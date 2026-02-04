
import React from 'react';
import { StudyTechnique } from '../types';

const techniques: StudyTechnique[] = [
  {
    id: 'working-memory',
    title: 'Working Memory',
    lobe: 'Retention Strategies',
    description: 'Externalize your memory. Use "Memory Anchors" like leaving your keys on your lunch bag, or use digital capture tools immediately when a thought occurs.',
    color: '#9ccc65'
  },
  {
    id: 'self-monitoring',
    title: 'Self-monitoring',
    lobe: 'Progress Tracking',
    description: 'Set "Check-in Alarms" every 30 minutes to ask yourself: "Am I doing what I intended to do?" This builds awareness of time-blindness.',
    color: '#66bb6a'
  },
  {
    id: 'planning',
    title: 'Planning and Prioritizing',
    lobe: 'Structural Hacks',
    description: 'Use the "Rule of 3": Identify only 3 must-do tasks for the day. Break them down into micro-steps that take less than 10 minutes each.',
    color: '#a04070'
  },
  {
    id: 'task-initiation',
    title: 'Task Initiation',
    lobe: 'Overcoming Friction',
    description: 'Try the "5-Minute Rule": Commit to doing a task for just 5 minutes. Usually, the dopamine from starting is enough to keep you going.',
    color: '#f06292'
  },
  {
    id: 'organization',
    title: 'Organization',
    lobe: 'Environment Design',
    description: 'Create "Point of Performance" systems. Store things exactly where they are used, not where they "belong" in a traditional house.',
    color: '#ef5350'
  },
  {
    id: 'impulse-control',
    title: 'Impulse Control',
    lobe: 'Inhibitory Training',
    description: 'Implement a "Pause Protocol". When you feel an urge to switch tasks, write down the new idea on a "Later List" and stay on the current task.',
    color: '#29b6f6'
  },
  {
    id: 'emotional-control',
    title: 'Emotional Control',
    lobe: 'Regulation Tools',
    description: 'Practice "Name it to Tame it". Labeling the frustration of a difficult task reduces the amygdala\'s response and helps you stay engaged.',
    color: '#42a5f5'
  },
  {
    id: 'flexible-thinking',
    title: 'Flexible Thinking',
    lobe: 'Cognitive Agility',
    description: 'Use "Thinking Hats". When stuck, explicitly switch perspectives: "What would a beginner do?" or "How would I solve this with no budget?"',
    color: '#ffb74d'
  }
];

const brainLightbulbImageSrc = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9Imdsb3ciIGN4PSI1MCUiIGN5PSI1MCUiIHI9IjUwJSIgZng9IjUwJSIgZnk9IjUwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2ZmZjljNCIgc3RvcC1vcGFjaXR5PSIxIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjZmZmMTc2IiBzdG9wLW9wYWNpdHk9IjAiLz48L3JhZGlhbEdyYWRpZW50PjwvZGVmcz48Y2lyY2xlIGN4PSIyNTYiIGN5PSIyMDAiIHI9IjE4MCIgZmlsbD0idXJsKCNnbG93KSIgb3BhY2l0eT0iMC42Ii8+PHBhdGggZD0iTTE1NiAzNjAgQyAxMjYgMzIwIDg2IDI3MCA4NiAyMDAgQyA4NiAxMDYgMTYyIDMwIDI1NiAzMCBDIDM1MCAzMCA0MjYgMTA2IDQyNiAyMDAgQyA0MjYgMjcwIDM4NiAzMjAgMzU2IDM2MCBMIDMzNiAzOTAgTCAxNzYgMzkwIEwgMTU2IDM2MCIgZmlsbD0iI2ZmZWNiMyIgc3Ryb2tlPSIjZmZkNTRmIiBzdHJva2Utd2lkdGg9IjUiIG9wYWNpdHk9IjAuNCIvPjxwYXRoIGQ9Ik0xNTYgMzYwIEMgMTI2IDMyMCA4NiAyNzAgODYgMjAwIEMgODYgMTA2IDE2MiAzMCAyNTYgMzAgQyAzNTAgMzAgNDI2IDEwNiA0MjYgMjAwIEMgNDI2IDI3MCAzODYgMzIwIDM1NiAzNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZkZDgzNSIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMzYsIDEwMCkgc2NhbGUoMC44KSI+PHBhdGggZD0iTTE1MCA1MCBDIDEwMCA1MCA2MCA5MCA2MCAxNTAgQyA2MCAyMTAgOTAgMjMwIDExMCAyNjAgQyA5MCAyOTAgMTEwIDMzMCAxNTAgMzMwIiBmaWxsPSIjZjA2MjkyIiBzdHJva2U9IiNkODFiNjAiIHN0cm9rZS13aWR0aD0iOCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik0xNTAgNTAgQyAyMDAgNTAgMjQwIDkwIDI0MCAxNTAgQyAyNDAgMjEwIDIxMCAyMzAgMTkwIDI2MCBDIDIxMCAyOTAgMTkwIDMzMCAxNTAgMzMwIiBmaWxsPSIjZWM0MDdhIiBzdHJva2U9IiNkODFiNjAiIHN0cm9rZS13aWR0aD0iOCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik0xMDAgMTUwIFEgMTUwIDEzMCAxNTAgMjAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNhZDE0NTciIHN0cm9rZS13aWR0aD0iNiIvPjxwYXRoIGQ9Ik0yMDAgMTUwIFEgMTUwIDEzMCAxNTAgMjAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNhZDE0NTciIHN0cm9rZS13aWR0aD0iNiIvPjxwYXRoIGQ9Ik0xNTAgNTAgTCAxNTAgMzMwIiBmaWxsPSJub25lIiBzdHJva2U9IiNhZDE0NTciIHN0cm9rZS13aWR0aD0iNiIvPjwvZz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNzYsIDM5MCkiPjxyZWN0IHg9IjEwIiB5PSIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjI1IiByeD0iNSIgZmlsbD0iI2UwZTBlMCIgc3Ryb2tlPSIjOWU5ZTllIiBzdHJva2Utd2lkdGg9IjIiLz48cmVjdCB4PSIyMCIgeT0iMjUiIHdpZHRoPSIxMjAiIGhlaWdodD0iMjUiIHJ4PSI1IiBmaWxsPSIjZTBlMGUwIiBzdHJva2U9IiM5ZTllOWUiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjMwIiB5PSI1MCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIyNSIgcng9IjUiIGZpbGw9IiNlMGUwZTAiIHN0cm9rZT0iIzllOWU5ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTUwIDc1IEwgMTEwIDc1IEwgMTAwIDk1IEwgNjAgOTUgWiIgZmlsbD0iIzQyNDI0MiIvPjwvZz48ZyBmaWxsPSIjZmZjYTI4Ij48Y2lyY2xlIGN4PSI1MCIgY3k9IjgwIiByPSIxMCIgb3BhY2l0eT0iMC44Ii8+PGNpcmNsZSBjeD0iNDUwIiBjeT0iODAiIHI9IjEwIiBvcGFjaXR5PSIwLjgiLz48Y2lyY2xlIGN4PSIyNTAiIGN5PSIxMCIgcj0iOCIgb3BhY2l0eT0iMC44Ii8+PC9nPjwvc3ZnPg==";

const StudyTechniques: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-6 animate-in fade-in duration-1000">
      <div className="text-center mb-8">
        <h1 className="text-5xl font-black text-gray-800 tracking-tight mb-4 uppercase">Executive Function Activities</h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-10">
          Identify and master the core cognitive functions that drive your potential.
        </p>
        
        {/* Centered Image Section */}
        <div className="relative w-full max-w-[375px] mx-auto flex items-center justify-center">
          <img
            src={brainLightbulbImageSrc}
            alt="Brain Lightbulb Graphic"
            className="w-full h-auto drop-shadow-[0_25px_25px_rgba(0,0,0,0.08)] transition-transform duration-500 hover:scale-105"
          />
        </div>
      </div>
    </div>
  );
};

export default StudyTechniques;
