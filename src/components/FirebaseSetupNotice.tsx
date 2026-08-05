interface Props {
  missingKeys: string[];
}

export default function FirebaseSetupNotice({ missingKeys }: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl card p-6 sm:p-8 animate-scale-in">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-400 font-bold">
            !
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">
              Finish Firebase setup
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              The app can&apos;t start because your Firebase credentials aren&apos;t
              configured yet.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 text-sm text-slate-300">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Create a project at{' '}
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-400 hover:underline"
              >
                console.firebase.google.com
              </a>
              .
            </li>
            <li>
              Enable <span className="font-medium text-white">Authentication → Email/Password</span>.
            </li>
            <li>
              Create a <span className="font-medium text-white">Firestore</span> database (any region).
            </li>
            <li>
              In <span className="font-medium text-white">Project settings → Your apps</span>, add a{' '}
              <span className="font-medium text-white">Web app</span> and copy its config.
            </li>
            <li>
              Copy <code className="rounded bg-white/10 px-1 py-0.5 text-slate-100">.env.example</code>{' '}
              to <code className="rounded bg-white/10 px-1 py-0.5 text-slate-100">.env</code> and paste
              the values, then restart <code className="rounded bg-white/10 px-1 py-0.5 text-slate-100">npm run dev</code>.
            </li>
          </ol>

          <div>
            <p className="font-medium text-white">Missing / placeholder variables:</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {missingKeys.map((k) => (
                <li key={k}>
                  <code className="rounded-md border border-red-500/20 bg-red-500/10 px-2 py-1 text-xs text-red-300">
                    {k}
                  </code>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500">
            Vite only reads <code className="text-slate-400">.env</code> at startup — after editing it, stop the dev
            server and run <code className="text-slate-400">npm run dev</code> again.
          </p>
        </div>
      </div>
    </div>
  );
}
