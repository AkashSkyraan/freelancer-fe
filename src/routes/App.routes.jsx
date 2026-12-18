import ClientProfile from "../pages/client/profile/Index";
import PostProject from "../pages/client/project/post-project/Index";
import ProjectPreview from "../pages/client/project/project-preview/Index";
import FreelancerProfile from "../pages/freelancer/profile/Index";

const appRoutes = [
  // CLIENT ROUTES HERE
  {
    path: "client-profile",
    element: <ClientProfile />,
  },
  {
    path: "post-project",
    element: <PostProject />,
  },
  {
    path: "project-preview",
    element: <ProjectPreview />,
  },

  // FREELANCER ROUTES HERE
  {
    path: "freelancer-profile-personal",
    element: <FreelancerProfile />,
  },
];

export default appRoutes;
