import { authApi } from "../api/index";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">ReviewIQ</h1>
        <p className="text-sm text-gray-500 mb-8">AI-powered review intelligence</p>
        <a
          href={authApi.loginUrl}
          className="flex items-center justify-center gap-3 w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5 h-5"
            alt="Google"
          />
          Continue with Google
        </a>
        <p className="text-xs text-gray-400 mt-6">
          Connects your Google Business Profile
        </p>
      </div>
    </div>
  );
}
