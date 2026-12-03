import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { SkillGapItem } from '../../types/domain';

export const SkillRadarChart: React.FC<{ skills: SkillGapItem[] }> = ({ skills }) => {
  const data = skills.slice(0, 6).map((s) => ({
    subject: s.skill.length > 15 ? `${s.skill.slice(0, 14)}…` : s.skill,
    current: s.currentLevel,
    target: s.targetLevel,
  }));

  if (data.length === 0) return null;

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="rgba(148, 163, 184, 0.16)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Target Readiness"
            dataKey="target"
            stroke="#22d3ee"
            fill="#22d3ee"
            fillOpacity={0.1}
            strokeDasharray="4 4"
          />
          <Radar
            name="Current Level"
            dataKey="current"
            stroke="#8b5cf6"
            fill="#8b5cf6"
            fillOpacity={0.35}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0b1024',
              borderColor: 'rgba(139, 92, 246, 0.35)',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#f8fafc',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
