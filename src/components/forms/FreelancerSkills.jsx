import { useMemo, useState } from "react";
import { Select, Tag, message } from "antd";

/* ---------- Placeholder suggestions: replace with your API / real data ---------- */
export const DEFAULT_SKILLS = [
  "Illustrator",
  "Adobe Photoshop",
  "Canva",
  "Figma",
  "Adobe XD",
  "After Effects",
  "Premiere Pro",
  "Blender",
  "Sketch",
  "InDesign",
  "React",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Copywriting",
  "SEO",
  "Project Management",
];

const selectClass = `
  w-full
  [&_.ant-select-selector]:!rounded-full
  [&_.ant-select-selector]:!px-4
  [&_.ant-select-selector]:sm:!px-5
  [&_.ant-select-selector]:!border-gray-200
  [&_.ant-select-selection-placeholder]:!text-gray-400
  [&_.ant-select-selection-placeholder]:!text-xs
  [&_.ant-select-selection-placeholder]:sm:!text-sm
  [&_.ant-select-selection-search-input]:!text-sm
  [&_.ant-select-arrow]:!text-gray-800
  [&_.ant-select-arrow]:!end-4
  [&_.ant-select-arrow]:sm:!end-5
`;

/**
 * SkillsForm
 * Works standalone, or as a child of <Form.Item name="skills"> (value / onChange).
 *
 * @param {object}   props
 * @param {string[]} [props.value]          controlled list of skills
 * @param {string[]} [props.defaultValue]   initial list when uncontrolled
 * @param {Function} [props.onChange]       (skills: string[]) => void
 * @param {string[]} [props.options]        suggestions shown in the dropdown
 * @param {number}   [props.max=25]         maximum number of skills
 * @param {boolean}  [props.allowCustom=true] let people add skills not in the list
 * @param {string}   [props.className]
 */
export default function SkillsForm({
  value,
  defaultValue = [],
  onChange,
  options = DEFAULT_SKILLS,
  max = 25,
  allowCustom = true,
  className = "",
}) {
  const [inner, setInner] = useState(defaultValue);
  const [search, setSearch] = useState("");

  const skills = value ?? inner;
  const isFull = skills.length >= max;

  const update = (next) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const addSkill = (raw) => {
    const skill = raw.trim();
    if (!skill) return;
    if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    if (isFull) {
      message.warning(`You can add up to ${max} skills`);
      return;
    }
    update([...skills, skill]);
    setSearch("");
  };

  const removeSkill = (skill) => update(skills.filter((s) => s !== skill));

  const selectOptions = useMemo(() => {
    const taken = new Set(skills.map((s) => s.toLowerCase()));
    const list = options
      .filter((o) => !taken.has(o.toLowerCase()))
      .map((o) => ({ label: o, value: o }));

    const q = search.trim();
    const exists = options.some((o) => o.toLowerCase() === q.toLowerCase());
    if (allowCustom && q && !exists && !taken.has(q.toLowerCase())) {
      list.unshift({ label: `Add "${q}"`, value: q, custom: true });
    }
    return list;
  }, [options, skills, search, allowCustom]);

  const counter = `${String(skills.length).padStart(2, "0")}/${max}`;

  return (
    <div className="mx-auto w-[95%] px-4 pb-8 pt-5 sm:px-6 md:w-[75%]">
      <section className={`${className}`}>
        <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
          List out your Skills
        </h2>
        <p className="mb-4 mt-2 text-xs leading-relaxed text-gray-800 sm:text-sm">
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the industry's
        </p>

        <div className="rounded-2xl border border-gray-300 bg-white px-4 py-4 shadow-md sm:px-6 sm:py-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <label
              htmlFor="skills-select"
              className="text-sm font-medium text-gray-900"
            >
              Add Skills
            </label>
            <span
              className={`text-xs ${isFull ? "text-red-500" : "text-gray-500"}`}
              aria-live="polite"
            >
              {counter}
            </span>
          </div>

          <Select
            id="skills-select"
            size="large"
            showSearch
            value={null}
            placeholder="Enter and choose your Skills"
            searchValue={search}
            onSearch={setSearch}
            onSelect={(v) => addSkill(v)}
            options={selectOptions}
            filterOption={(input, opt) =>
              opt.custom ||
              opt.label.toLowerCase().includes(input.toLowerCase())
            }
            notFoundContent={
              <span className="text-xs text-gray-400">No matching skills</span>
            }
            disabled={false}
            className={selectClass}
            getPopupContainer={(node) => node.parentNode}
          />

          <div
            className="mt-4 flex min-h-[56px] flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-3 sm:gap-3"
            aria-label="Selected skills"
          >
            {skills.length === 0 ? (
              <span className="text-xs text-gray-400">No skills added yet</span>
            ) : (
              skills.map((skill) => (
                <Tag
                  key={skill}
                  closable
                  onClose={(e) => {
                    e.preventDefault();
                    removeSkill(skill);
                  }}
                  className="!m-0 !max-w-full !truncate !rounded-full !border-[#1677ff] !bg-blue-50 !px-3 !py-1 !text-xs !text-[#1677ff]"
                >
                  {skill}
                </Tag>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
