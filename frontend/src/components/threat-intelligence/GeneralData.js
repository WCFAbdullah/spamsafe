import React from "react";
import {
  InformationCircleIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

const GeneralData = ({ generalData }) => {
  if (!generalData) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center mb-4">
          <InformationCircleIcon className="h-6 w-6 text-blue-500 mr-3" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            General Information
          </h3>
        </div>
        <div className="text-center py-8">
          <InformationCircleIcon className="h-12 w-12 text-blue-500 mx-auto mb-3 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400">
            No general information available
          </p>
        </div>
      </div>
    );
  }

  const getPulseCountColor = (count) => {
    if (count > 100) return "text-red-600 dark:text-red-400";
    if (count > 50) return "text-orange-600 dark:text-orange-400";
    if (count > 10) return "text-yellow-600 dark:text-yellow-400";
    return "text-green-600 dark:text-green-400";
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-blue-200 dark:border-blue-700 p-6">
      <div className="flex items-center mb-6">
        <InformationCircleIcon className="h-6 w-6 text-blue-500 mr-3" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          General Information
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900 dark:text-white flex items-center">
            <GlobeAltIcon className="h-5 w-5 text-gray-400 mr-2" />
            Domain Details
          </h4>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Indicator
              </p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {generalData.indicator || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Type</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {generalData.type_title || generalData.type || "N/A"}
              </p>
            </div>

            {generalData.alexa && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Alexa Rank
                </p>
                <a
                  href={generalData.alexa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View on Alexa
                </a>
              </div>
            )}

            {generalData.whois && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  WHOIS
                </p>
                <a
                  href={generalData.whois}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View WHOIS
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Threat Information */}
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900 dark:text-white flex items-center">
            <ShieldCheckIcon className="h-5 w-5 text-gray-400 mr-2" />
            Threat Intelligence
          </h4>

          <div className="space-y-3">
            {generalData.pulse_info && (
              <>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Pulse Count
                  </p>
                  <p
                    className={`text-sm font-medium ${getPulseCountColor(
                      generalData.pulse_info.count
                    )}`}
                  >
                    {generalData.pulse_info.count || 0} pulses
                  </p>
                </div>

                {generalData.pulse_info.related && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Related Threats
                    </p>
                    <div className="space-y-1">
                      {generalData.pulse_info.related.alienvault?.adversary
                        ?.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Adversaries:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {generalData.pulse_info.related.alienvault.adversary
                              .slice(0, 3)
                              .map((adv, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                >
                                  {adv}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}

                      {generalData.pulse_info.related.alienvault
                        ?.malware_families?.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Malware Families:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {generalData.pulse_info.related.alienvault.malware_families
                              .slice(0, 3)
                              .map((malware, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
                                >
                                  {malware}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {generalData.sections && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Available Sections
                </p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {generalData.sections.map((section, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                    >
                      {section}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Validation and False Positives */}
      {(generalData.validation || generalData.false_positive) && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {generalData.validation && generalData.validation.length > 0 && (
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                  Validation
                </h4>
                <div className="space-y-2">
                  {generalData.validation.map((validation, index) => (
                    <div
                      key={index}
                      className="text-sm text-gray-700 dark:text-gray-300"
                    >
                      {typeof validation === "string" ? (
                        validation
                      ) : typeof validation === "object" && validation !== null ? (
                        <div className="space-y-1">
                          {validation.name && (
                            <div><strong>Name:</strong> {validation.name}</div>
                          )}
                          {validation.source && (
                            <div><strong>Source:</strong> {validation.source}</div>
                          )}
                          {validation.message && (
                            <div><strong>Message:</strong> {validation.message}</div>
                          )}
                        </div>
                      ) : (
                        String(validation)
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {generalData.false_positive &&
              generalData.false_positive.length > 0 && (
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                    False Positives
                  </h4>
                  <div className="space-y-2">
                    {generalData.false_positive.map((fp, index) => (
                      <div
                        key={index}
                        className="text-sm text-gray-700 dark:text-gray-300"
                      >
                        {typeof fp === "string" ? (
                          fp
                        ) : typeof fp === "object" && fp !== null ? (
                          <div className="space-y-1">
                            {Object.entries(fp).map(([key, value]) => (
                              <div key={key}>
                                <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {String(value)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          String(fp)
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneralData;
