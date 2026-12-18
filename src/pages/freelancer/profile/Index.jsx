// pages/freelancer/profile/index.jsx

import { Outlet } from "react-router-dom";
import FreelancerProfileStepper from "../../../components/stepper/FreelancerFormStepper";
import Header from "../../../components/Header";
import PersonalForm from "../../../components/forms/FreelancerPersonal";
import PositionForm from "../../../components/forms/FreelancerPosition";
import ServiceForm from "../../../components/forms/FreelancerServices";
import SkillsForm from "../../../components/forms/FreelancerSkills";
import { Button } from "antd";

const Index = () => {
  const ArrowUpIcon = () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <Header purpose="auth" />

      {/* gradient fills everything between header and footer, stepper included */}
      <main className="flex-1 bg-gradient-to-br from-sky-50 via-emerald-50 to-orange-50">
        <FreelancerProfileStepper />

        <div className="mt-6">
          <ServiceForm />
          <Outlet />
        </div>
      </main>

      {/* back to top: zero-height sticky row, directly above the footer.
          Floats 16px above the bottom of the browser while scrolling and
          rests 16px above the footer at the end of the page. */}
      <div className="pointer-events-none sticky bottom-0 z-10 h-0 shrink-0">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="pointer-events-auto absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-blue-500 bg-white text-blue-500 shadow-sm transition hover:bg-blue-50 sm:right-10"
        >
          <ArrowUpIcon />
        </button>
      </div>

      {/* footer: always 56px, normal flow (not sticky), pushed to the bottom on short pages */}
      <footer className="h-14 shrink-0 border-t border-gray-100 bg-white">
        <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Button
            shape="round"
            onClick={() => navigate(-1)}
            className="!h-10 !min-w-28 !border-gray-900 !text-sm !font-medium !text-gray-900 sm:!min-w-40"
          >
            Back
          </Button>

          <Button
            type="primary"
            shape="round"
            htmlType="submit"
            // form={STEP_FORM_ID}
            className="!h-10 !min-w-28 !text-sm !font-medium sm:!min-w-40"
          >
            Create
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default Index;
