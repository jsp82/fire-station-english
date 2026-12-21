import React, { useEffect, useRef, useState } from 'react';

interface ChromaMotionActorProps {
  videoSrc: string;
  fallbackSrc: string;
  chromaColor: 'green' | 'magenta';
  threshold?: number;
  playbackRate?: number;
  contentScale?: number;
  className?: string;
  alt?: string;
}

/**
 * GPU-accelerated WebGL real-time chroma-key looping AI motion actor
 * with automatic 2D Canvas fallback and instant static PNG fallback while buffering.
 */
export const ChromaMotionActor: React.FC<ChromaMotionActorProps> = ({
  videoSrc,
  fallbackSrc,
  chromaColor,
  threshold = 0.34,
  playbackRate = 1.0,
  contentScale = 1.0,
  className = '',
  alt = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasFrame, setHasFrame] = useState(false);

  const settingsRef = useRef({ chromaColor, threshold, playbackRate });
  settingsRef.current = { chromaColor, threshold, playbackRate };

  // Keep playbackRate synced cleanly
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Reset frame indicator & restart playback when videoSrc switches
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.playbackRate = settingsRef.current.playbackRate;
    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [videoSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    let rafId = 0;
    let alive = true;
    let frameSignaled = false;

    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: false,
      alpha: true,
      antialias: true,
    });

    let renderFrame: (v: HTMLVideoElement) => void;
    let cleanupGl: (() => void) | null = null;

    if (gl) {
      const vsSrc = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
          vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;
      const fsSrc = `
        precision mediump float;
        uniform sampler2D uTex;
        uniform float uThreshold;
        uniform float uMode; // 0.0 = green, 1.0 = magenta
        varying vec2 vUv;

        void main() {
          vec4 c = texture2D(uTex, vUv);
          vec3 rgb = c.rgb;
          float alpha = 1.0;

          if (uMode < 0.5) {
            // Pure chroma green (#00FF00)
            float rbMax = max(c.r, c.b);
            float excess = c.g - rbMax;
            alpha = 1.0 - smoothstep(uThreshold * 0.48, uThreshold * 1.08, excess);
            if (c.g > 0.45 && excess > uThreshold * 0.85) {
              alpha = 0.0;
            }
            if (excess > 0.04) {
              float spill = clamp((excess - 0.04) * 1.45, 0.0, 1.0);
              rgb.g = mix(rgb.g, rbMax * 0.98, spill * 0.85);
            }
          } else {
            // Pure chroma magenta (#FF00FF) — preserves Taebin's mint-green sweater & red shoes!
            float rbMin = min(c.r, c.b);
            float excess = rbMin - c.g;
            alpha = 1.0 - smoothstep(uThreshold * 0.42, uThreshold * 1.02, excess);
            if (rbMin > 0.45 && excess > uThreshold * 0.82) {
              alpha = 0.0;
            }
            if (excess > 0.05) {
              float spill = clamp((excess - 0.05) * 1.35, 0.0, 1.0);
              float target = (c.g + max(c.r, c.b)) * 0.5;
              rgb.r = mix(rgb.r, min(rgb.r, target), spill * 0.65);
              rgb.b = mix(rgb.b, min(rgb.b, c.g * 1.08), spill * 0.82);
            }
          }

          gl_FragColor = vec4(rgb, alpha);
        }
      `;

      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };

      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      const prog = gl.createProgram();
      if (prog && vs && fs) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );
        const loc = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        const uThreshold = gl.getUniformLocation(prog, 'uThreshold');
        const uMode = gl.getUniformLocation(prog, 'uMode');

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        renderFrame = (v) => {
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
          gl.uniform1f(uThreshold, settingsRef.current.threshold);
          gl.uniform1f(uMode, settingsRef.current.chromaColor === 'magenta' ? 1.0 : 0.0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };

        cleanupGl = () => {
          gl.deleteTexture(tex);
          gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        };
      } else {
        renderFrame = () => {};
      }
    } else {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      renderFrame = (v) => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = img.data;
        const thr = settingsRef.current.threshold * 255;
        const isMagenta = settingsRef.current.chromaColor === 'magenta';
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          if (!isMagenta) {
            const rbMax = r > b ? r : b;
            const ex = g - rbMax;
            if (ex > thr * 0.55) {
              const t = Math.min(1, Math.max(0, (ex - thr * 0.5) / (thr * 0.55)));
              d[i + 3] = Math.round((1 - t) * 255);
            }
            if (ex > 10) d[i + 1] = Math.min(g, rbMax + 6);
          } else {
            const rbMin = r < b ? r : b;
            const ex = rbMin - g;
            if (ex > thr * 0.5) {
              const t = Math.min(1, Math.max(0, (ex - thr * 0.45) / (thr * 0.55)));
              d[i + 3] = Math.round((1 - t) * 255);
            }
          }
        }
        ctx.putImageData(img, 0, 0);
      };
    }

    const tick = () => {
      if (!alive) return;
      if (video.readyState >= 2 && video.videoWidth > 0) {
        try {
          renderFrame(video);
          if (!frameSignaled) {
            frameSignaled = true;
            setHasFrame(true);
          }
        } catch {
          // ignore transient upload errors
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const retryPlay = () => {
      video.muted = true;
      video.play().catch(() => {});
    };
    window.addEventListener('pointerdown', retryPlay, { passive: true });
    retryPlay();
    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', retryPlay);
      cleanupGl?.();
    };
  }, []);

  return (
    <div className={`chroma-actor-box ${className}`}>
      <video
        ref={videoRef}
        src={videoSrc}
        loop
        muted
        playsInline
        autoPlay
        preload="auto"
        className="chroma-hidden-video"
      />
      {!hasFrame && (
        <img
          src={fallbackSrc}
          alt={alt}
          className="chroma-fallback-img"
          draggable={false}
        />
      )}
      <canvas
        ref={canvasRef}
        width={360}
        height={640}
        className={`chroma-canvas ${hasFrame ? 'ready' : ''}`}
        style={{
          transform: contentScale !== 1 ? `scale(${contentScale})` : undefined,
          transformOrigin: '50% 86%',
        }}
        aria-label={alt}
      />
    </div>
  );
};
