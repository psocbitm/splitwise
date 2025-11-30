// src/pages/LandingPage.tsx
import { Link } from "react-router";
import { useAppSelector } from "../app/hooks";

export const LandingPage = () => {
  const { user } = useAppSelector((s) => s.auth);

  return (
    <div className="relative isolate px-6 lg:px-8 w-full">
      {/* TOP GRADIENT */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -z-10 transform-gpu overflow-hidden blur-3xl"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
        />
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-2xl w-full">
        <div className="hidden sm:mb-8 sm:flex sm:justify-center">
          <div className="relative rounded-full px-3 py-1 text-sm text-gray-400 ring-1 ring-white/10 hover:ring-white/20 transition">
            ✨ Now with simplified debt calculation.{" "}
            <Link
              to="/groups"
              className="font-semibold text-sky-400 hover:text-sky-300"
            >
              <span aria-hidden="true" className="absolute inset-0" />
              See how it works →
            </Link>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">
            Split expenses,{" "}
            <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              stay friends
            </span>
          </h1>
          <p className="mt-8 text-lg font-medium text-gray-400 sm:text-xl leading-8">
            Track shared expenses with friends, roommates, or travel groups.
            Settle debts easily with smart balance calculations that minimize
            transactions and keep everyone happy.
          </p>

          <div className="mt-10 flex items-center justify-center gap-x-6">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-md bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 transition"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/groups"
                  className="text-sm font-semibold text-white hover:text-gray-300 transition"
                >
                  View Groups →
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="rounded-md bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 transition"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
