
import React from 'react';

const Introduction: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-in fade-in duration-700">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Learning and Memory</h1>
        <p className="text-xl text-gray-600">Understanding how your brain processes information is the first step to mastering it.</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        <section className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-600">
          <h2 className="text-2xl font-semibold text-blue-800 mb-3">
            <i className="fas fa-brain mr-2"></i> How We Learn
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Learning isn't just about reading; it's about making connections. For ADHD brains, dopamine-seeking behaviors often mean we learn best when information is novel, exciting, or directly applicable.
          </p>
          <ul className="mt-4 space-y-2 text-gray-600">
            <li className="flex items-center"><i className="fas fa-check-circle text-green-500 mr-2"></i> Encoding: Catching the info.</li>
            <li className="flex items-center"><i className="fas fa-check-circle text-green-500 mr-2"></i> Storage: Keeping the info.</li>
            <li className="flex items-center"><i className="fas fa-check-circle text-green-500 mr-2"></i> Retrieval: Finding the info when needed.</li>
          </ul>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-green-600">
          <h2 className="text-2xl font-semibold text-green-800 mb-3">
            <i className="fas fa-memory mr-2"></i> Working Memory
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Many people with ADHD have a smaller "working memory" bucket. This makes it harder to hold multiple instructions at once. We recommend "externalizing" memory through lists and visuals.
          </p>
          <div className="mt-6 p-4 bg-green-50 rounded-lg text-green-800 italic">
            "Your brain is for having ideas, not for holding them." — David Allen
          </div>
        </section>
      </div>

      <div className="bg-blue-50 p-8 rounded-2xl border border-blue-100">
        <h3 className="text-2xl font-bold text-blue-900 mb-4">Quick ADHD Memory Tips</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <i className="fas fa-sticky-note text-3xl text-yellow-500 mb-2"></i>
            <p className="font-medium">Sticky Notes</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <i className="fas fa-volume-up text-3xl text-blue-500 mb-2"></i>
            <p className="font-medium">Speak it Aloud</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <i className="fas fa-image text-3xl text-purple-500 mb-2"></i>
            <p className="font-medium">Visual Cues</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Introduction;
