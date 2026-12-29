import React from 'react';
import { STORY_CONTENT } from '../data/vallabo';

export const StorySection: React.FC = () => {
  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="border-b border-royal/15 bg-cream py-10 dark:border-royal-200/20 dark:bg-[#0C1326] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="text-left lg:col-span-7">
            <h1
              id="story-heading"
              className="font-display text-3xl font-bold text-royal dark:text-[#FAF6EE] sm:text-4xl"
            >
              {STORY_CONTENT.heading}
            </h1>
            <p className="mt-4 text-base font-semibold leading-relaxed text-royal-900 dark:text-[#FAF6EE] sm:text-lg">
              {STORY_CONTENT.lead}
            </p>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-royal-900/85 dark:text-[#FAF6EE]/85 sm:text-base">
              {STORY_CONTENT.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          <aside
            aria-label="Vallabo Guwahati summary"
            className="rounded-2xl border border-royal/20 bg-white p-5 text-left dark:border-royal-200/20 dark:bg-[#141E38] lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-royal dark:text-[#FAF6EE]">
              At a glance
            </h2>
            <dl className="mt-4 divide-y divide-royal/15 dark:divide-royal-200/15">
              {STORY_CONTENT.highlights.map((highlight) => (
                <div key={highlight.title} className="py-3 first:pt-0 last:pb-0">
                  <dt className="font-display text-base font-bold text-royal dark:text-[#FAF6EE]">
                    {highlight.title}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-royal-900/80 dark:text-[#FAF6EE]/80">
                    {highlight.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
};
