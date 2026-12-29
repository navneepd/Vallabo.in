import React from 'react';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { SHOP_INFO } from '../data/vallabo';

export const VisitSection: React.FC = () => {
  const [rajgarh, rehabari, chandmari] = SHOP_INFO.locations;

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="bg-cream py-10 dark:bg-[#0C1326] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl text-left">
          <h1
            id="visit-heading"
            className="font-display text-3xl font-bold text-royal dark:text-[#FAF6EE] sm:text-4xl"
          >
            Guwahati Locations
          </h1>
          <p className="mt-2 text-sm text-royal-900/80 dark:text-[#FAF6EE]/80 sm:text-base">
            Visit our Rajgarh Road parlour or Rehabari mobile parlour, or order from Chandmari via
            Zomato.
          </p>
        </div>

        {rajgarh && (
          <article className="mt-8 rounded-2xl border-2 border-royal bg-white p-6 text-left dark:border-royal-200/40 dark:bg-[#141E38] sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold text-royal dark:text-[#FAF6EE]">
                  {rajgarh.name}
                </h2>
                <address className="mt-2 flex items-start gap-2 not-italic text-sm leading-relaxed text-royal-900/85 dark:text-[#FAF6EE]/85 sm:text-base">
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0 text-royal dark:text-royal-200"
                    aria-hidden="true"
                  />
                  <span>{rajgarh.address}</span>
                </address>

                <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                  {rajgarh.hours && (
                    <p className="inline-flex items-center gap-2 text-royal-900/85 dark:text-[#FAF6EE]/85">
                      <Clock
                        className="h-4 w-4 shrink-0 text-royal dark:text-royal-200"
                        aria-hidden="true"
                      />
                      <span>{rajgarh.hours}</span>
                    </p>
                  )}
                  {rajgarh.phone && rajgarh.phoneHref && (
                    <a
                      href={rajgarh.phoneHref}
                      className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-royal underline decoration-royal/40 underline-offset-4 hover:decoration-royal dark:text-royal-200"
                    >
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{rajgarh.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              {rajgarh.mapHref && (
                <div className="shrink-0">
                  <a
                    href={rajgarh.mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-royal bg-royal px-5 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-royal-700 active:scale-[0.98] dark:border-royal-200/40 dark:bg-royal-500 dark:text-white"
                  >
                    <span>Open in Maps</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </article>
        )}

        <div className="mt-6 grid overflow-hidden rounded-2xl border border-royal/20 bg-white divide-y divide-royal/15 dark:divide-royal-200/15 dark:border-royal-200/20 dark:bg-[#141E38] md:grid-cols-2 md:divide-x md:divide-y-0">
          {rehabari && (
            <article className="flex flex-col justify-between p-6 text-left">
              <div>
                <h2 className="font-display text-xl font-bold text-royal dark:text-[#FAF6EE]">
                  {rehabari.name}
                </h2>
                <address className="mt-2 not-italic text-sm leading-relaxed text-royal-900/85 dark:text-[#FAF6EE]/85">
                  {rehabari.address}
                </address>
                {rehabari.hours && (
                  <p className="mt-3 flex items-start gap-2 text-sm text-royal-900/80 dark:text-[#FAF6EE]/80">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-royal dark:text-royal-200"
                      aria-hidden="true"
                    />
                    <span>{rehabari.hours}</span>
                  </p>
                )}
              </div>

              {rehabari.phone && rehabari.phoneHref && (
                <div className="mt-5">
                  <a
                    href={rehabari.phoneHref}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-royal/30 bg-cream px-4 text-sm font-semibold text-royal transition-colors hover:border-royal hover:bg-royal-50 active:scale-[0.98] dark:border-royal-200/30 dark:bg-[#0C1326] dark:text-[#FAF6EE]"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Call {rehabari.phone}</span>
                  </a>
                </div>
              )}
            </article>
          )}

          {chandmari && (
            <article className="flex flex-col justify-between p-6 text-left">
              <div>
                <h2 className="font-display text-xl font-bold text-royal dark:text-[#FAF6EE]">
                  {chandmari.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-royal-900/85 dark:text-[#FAF6EE]/85">
                  {chandmari.address}
                </p>
              </div>

              {chandmari.zomatoHref && (
                <div className="mt-5">
                  <a
                    href={chandmari.zomatoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-royal bg-royal px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-royal-700 active:scale-[0.98] dark:border-royal-200/40 dark:bg-royal-500 dark:text-white"
                  >
                    <span>Order on Zomato</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </section>
  );
};
