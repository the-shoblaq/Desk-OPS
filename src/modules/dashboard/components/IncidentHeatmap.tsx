import React, { useEffect, useRef } from 'react';

export const IncidentHeatmap: React.FC<{ data: any[] }> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data.length) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const width = canvasRef.current.width;
    const height = canvasRef.current.height;

    ctx.clearRect(0, 0, width, height);

    // Mock map background
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 40) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
    }
    for (let i = 0; i < height; i += 40) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
    }

    // Draw heatmap points
    data.forEach(point => {
      // Simple projection for demo: normalize lat/long to canvas size
      // Assuming a bounded area for the command
      const x = ((point.longitude + 180) % 360) / 360 * width;
      const y = ((90 - point.latitude) % 180) / 180 * height;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30);
      const color = point.threat_level === 'Critical' ? '218, 54, 51' : 
                    point.threat_level === 'High' ? '210, 153, 34' : '35, 134, 54';
      
      gradient.addColorStop(0, `rgba(${color}, 0.6)`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${color}, 1)`;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [data]);

  return (
    <div className="glass-panel p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold uppercase tracking-tight">Incident Heatmap (GIS)</h3>
        <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-ops-critical"></span> Critical</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-ops-pending"></span> High</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-ops-accent"></span> Routine</span>
        </div>
      </div>
      <div className="relative aspect-video bg-ops-bg rounded-lg overflow-hidden border border-ops-border">
        <canvas 
          ref={canvasRef} 
          width={800} height={450} 
          className="w-full h-full"
        />
        <div className="absolute bottom-4 right-4 bg-ops-card/80 backdrop-blur px-3 py-1.5 rounded border border-ops-border text-[10px] text-gray-400">
          COMMAND SECTOR: ALPHA-7
        </div>
      </div>
    </div>
  );
};
