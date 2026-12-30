import React from 'react';

export default function Background3D() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: '#0E0E0E',
      }}
    >
      {/* Subtle ambient thermal & mint radial glow matching editorial obsidian theme */}
      <div
        style={{
          position: 'absolute',
          top: '-18%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '900px',
          height: '620px',
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(184, 208, 210, 0.08) 0%, rgba(232, 184, 75, 0.06) 40%, rgba(229, 75, 43, 0.03) 65%, transparent 78%)',
          filter: 'blur(70px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          right: '-10%',
          width: '650px',
          height: '650px',
          background:
            'radial-gradient(circle, rgba(247, 201, 146, 0.045) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
    </div>
  );
}
