
import React from 'react';
import { DetectedObject } from '../types';

interface BoundingBoxOverlayProps {
  objects: DetectedObject[];
  containerRef: React.RefObject<HTMLDivElement>;
}

export const BoundingBoxOverlay: React.FC<BoundingBoxOverlayProps> = ({ objects, containerRef }) => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {objects.map((obj, idx) => {
        const { ymin, xmin, ymax, xmax } = obj.box_2d;
        const style: React.CSSProperties = {
          top: `${ymin / 10}%`,
          left: `${xmin / 10}%`,
          width: `${(xmax - xmin) / 10}%`,
          height: `${(ymax - ymin) / 10}%`,
          borderColor: 'rgba(255, 255, 255, 0.4)',
          borderWidth: '1px',
          position: 'absolute'
        };

        return (
          <div key={idx} style={style} className="border-solid group">
             {/* Corner brackets for a professional lens look */}
             <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white"></div>
             <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white"></div>
             <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white"></div>
             <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white"></div>
             
             <div className="absolute -top-5 left-0 text-[9px] uppercase tracking-tighter text-white opacity-60 flex items-center gap-1 whitespace-nowrap">
               <span>{obj.label}</span>
               <span className="text-[7px]">[{ (obj.confidence * 100).toFixed(0) }]</span>
             </div>
          </div>
        );
      })}
    </div>
  );
};
