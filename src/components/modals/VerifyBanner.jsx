import userProfileStore from "../../store/UserProfileStore";

const ProfileStatusBanner = () => {
  const user = userProfileStore((state) => state.user);

  const formStatus = user?.form_status;
  const documentStatus = user?.document_status;

  // Profile completion has the highest priority
  let banner = null;

  if (formStatus === 0 || formStatus === "0") {
    banner = {
      message:
        "Clients must complete Profile verification before posting a job. Please complete your profile to continue.",
      buttonText: "Complete profile",
      link: "/client-profile",
      type: "profile",
    };
  } else if (
    (formStatus === 1 || formStatus === "1") &&
    (documentStatus === 1 || documentStatus === "1")
  ) {
    banner = {
      message:
        "Clients must complete document verification before posting a job. Please submit your documents to continue.",
      buttonText: "Verify",
      link: "/document-verification",
      type: "document",
    };
  }

  // Don't show a banner if no action is required
  if (!banner) return null;

  return (
    <div className="w-full px-3 sm:px-5">
      <div
        className={`flex w-full flex-col gap-2.5 rounded-2xl border px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-full sm:px-5 sm:py-2.5 sm:shadow-none bg-[#FFFFFF] ${
          banner.type === "profile"
            ? "border-[#FBBC05] bg-white"
            : "border-[#FBBC05] bg-white"
        }`}
      >
        <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-2">
          <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#FBBC05] text-xs font-semibold text-[#FBBC05] sm:mt-0 sm:text-sm">
            !
          </span>

          <p className="min-w-0 text-[13px] leading-5 text-gray-600 sm:text-sm">
            {banner.message}
          </p>
        </div>

        <a
          href={banner.link}
          className="shrink-0 self-center rounded-full bg-blue-50 px-3.5 py-1 text-[13px] font-medium text-blue-600 no-underline transition hover:bg-blue-100 hover:text-blue-700 sm:self-center sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm sm:hover:bg-transparent"
        >
          {banner.buttonText}
        </a>
      </div>
    </div>
  );
};

export default ProfileStatusBanner;
