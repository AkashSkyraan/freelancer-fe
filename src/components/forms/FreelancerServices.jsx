import { useState } from "react";
import { Checkbox } from "antd";

/* ---------- Placeholder data: replace with your API / real data ---------- */
export const DEFAULT_CATEGORIES = [
  {
    key: "design",
    label: "Design and creativity",
    services: [
      "Graphic Design",
      "Logo & Brand Identity",
      "Web & App Design",
      "Illustration",
      "Animation & Motion Graphics",
      "Video Editing",
      "3D Modelling & Rendering",
      "Presentation Design",
      "Packaging Design",
    ],
  },
  {
    key: "tech",
    label: "Technology & Development",
    services: [
      "Web Development",
      "Mobile App Development",
      "Software Development",
      "QA & Testing",
      "DevOps & Cloud",
      "Data & Analytics",
      "AI & Machine Learning",
    ],
  },
  {
    key: "writing",
    label: "Writing & Content",
    services: [
      "Copywriting",
      "Blog & Article Writing",
      "Technical Writing",
      "Proofreading & Editing",
      "Translation",
      "Script Writing",
    ],
  },
  {
    key: "business",
    label: "Business & Management",
    services: [
      "Project Management",
      "Business Consulting",
      "Market Research",
      "HR & Recruitment",
      "Virtual Assistance",
    ],
  },
  {
    key: "finance",
    label: "Finance & Legal",
    services: [
      "Accounting & Bookkeeping",
      "Tax Consulting",
      "Financial Planning",
      "Contract Drafting",
      "Legal Advisory",
    ],
  },
  {
    key: "audio",
    label: "Audio, Video & Media",
    services: [
      "Voice Over",
      "Podcast Production",
      "Music Production",
      "Video Production",
      "Sound Design",
    ],
  },
  {
    key: "photo",
    label: "Photography & Videography",
    services: [
      "Product Photography",
      "Event Photography",
      "Wedding Videography",
      "Photo Retouching",
      "Drone Shoots",
    ],
  },
  {
    key: "education",
    label: "Education & Training",
    services: [
      "Online Tutoring",
      "Course Creation",
      "Corporate Training",
      "Career Coaching",
      "Language Teaching",
    ],
  },
  {
    key: "engineering",
    label: "Engineering & Architecture",
    services: [
      "CAD Drafting",
      "Architectural Design",
      "Structural Engineering",
      "Interior Planning",
      "Electrical Design",
    ],
  },
  {
    key: "sales",
    label: "Sales, E-commerce & Support",
    services: [
      "Lead Generation",
      "Store Setup & Management",
      "Customer Support",
      "Sales Consulting",
      "Marketplace Listing",
    ],
  },
  {
    key: "misc",
    label: "Miscellaneous / Lifestyle",
    services: [
      "Fitness Coaching",
      "Travel Planning",
      "Personal Styling",
      "Event Planning",
      "Other",
    ],
  },
];

/**
 * CategoriesServices
 * @param {object}   props
 * @param {Array}    [props.categories]      [{ key, label, services: string[] }]
 * @param {object}   [props.value]           controlled value: { [categoryKey]: string[] }
 * @param {object}   [props.defaultValue]    initial value when uncontrolled
 * @param {Function} [props.onChange]        (selectedMap) => void
 * @param {string}   [props.className]
 */
export default function CategoriesServices({
  categories = DEFAULT_CATEGORIES,
  value,
  defaultValue = {},
  onChange,
  className = "",
}) {
  const [activeKey, setActiveKey] = useState(categories[0]?.key);
  const [inner, setInner] = useState(defaultValue);

  const selected = value ?? inner;
  const active = categories.find((c) => c.key === activeKey) ?? categories[0];

  const handleServicesChange = (list) => {
    const next = { ...selected, [active.key]: list };
    if (!list.length) delete next[active.key];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <div className="mx-auto w-[95%] px-4 pb-8 pt-5 sm:px-6 md:w-[75%]">
      <section className={`${className}`}>
        <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Select Categories and services
        </h2>
        <p className="mb-4 mt-2 text-xs leading-relaxed text-gray-800 sm:text-sm">
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the industry's standard dummy text ever
          since
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.9fr]">
          {/* Categories */}
          <div className="min-w-0 rounded-xl bg-white px-4 py-4 shadow-sm sm:px-6 sm:py-5">
            <h3 className="mb-3 text-base font-semibold text-gray-900 sm:text-lg">
              Categories
            </h3>

            {/* Mobile: horizontal scroll chips. Desktop: vertical list */}
            <ul
              role="tablist"
              aria-label="Categories"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:flex-col md:gap-0 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((c) => {
                const isActive = c.key === active.key;
                const count = selected[c.key]?.length ?? 0;
                return (
                  <li key={c.key} className="shrink-0 md:shrink">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveKey(c.key)}
                      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-colors md:w-full md:whitespace-normal md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-[7px] md:text-left ${
                        isActive
                          ? "border-[#1677ff] bg-blue-50 text-[#1677ff]"
                          : "border-gray-200 text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      {c.label}
                      {count > 0 && (
                        <span className="ml-1.5 text-[11px] font-medium text-[#1677ff]">
                          ({count})
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Services */}
          <div className="min-w-0 rounded-xl bg-white px-4 py-4 shadow-sm sm:px-6 sm:py-5 md:pt-8">
            <h3 className="mb-3 text-base font-semibold text-gray-900 sm:text-lg">
              Services
            </h3>

            <Checkbox.Group
              key={active.key}
              value={selected[active.key] ?? []}
              onChange={handleServicesChange}
              className="!flex !flex-col !gap-3"
            >
              {active.services.map((s) => (
                <Checkbox
                  key={s}
                  value={s}
                  className="!m-0 !items-center [&_.ant-checkbox-label]:!text-xs [&_.ant-checkbox-label]:!text-gray-600 sm:[&_.ant-checkbox-label]:!text-[13px]"
                >
                  {s}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </div>
        </div>
      </section>
    </div>
  );
}
