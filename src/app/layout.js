import { PlannerProvider } from '@/context/PlannerContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import './globals.css';

export const metadata = {
  title: "DevFlow // Productive Engineer Planner",
  description: "A dark-themed premium daily planner and habit tracker designed specifically for working software engineers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <PlannerProvider>
            {children}
          </PlannerProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
