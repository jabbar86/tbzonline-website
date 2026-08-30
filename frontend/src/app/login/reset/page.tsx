import { Suspense } from 'react';
import { ResetForm } from './reset-form';

export default function ResetPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-16">
      <h1 className="font-display text-4xl">Reset password</h1>
      <Suspense>
        <ResetForm />
      </Suspense>
    </main>
  );
}
