import { Suspense } from "react";
import { SignupForm } from "./signup-form";

// useSearchParams() (used inside SignupForm to preselect the role from
// ?role=brand|clipper) requires a Suspense boundary for static prerendering
// — without it `next build` fails the whole build, not just this route.
export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
