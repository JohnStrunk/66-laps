'use client'

import { RouterProvider } from '@heroui/react';
import { ThemeProvider } from 'next-themes';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { usePostHog } from 'posthog-js/react';
import { Suspense, useEffect } from "react";

import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { useBellLapStore } from '@/modules/bellLapStore';
import { capturePostHogEvent } from '@/modules/phEvents';

function GlobalTimer() {
    const view = useBellLapStore(state => state.view);
    const tick = useBellLapStore(state => state.tick);

    useEffect(() => {
        if (view !== 'race') return;

        const interval = setInterval(() => {
            tick();
        }, 100);

        return () => clearInterval(interval);
    }, [view, tick]);

    return null;
}

function ensurePostHogInitialized(): void {
    const postHogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (typeof window !== 'undefined' && postHogKey && !posthog.__loaded) {
        posthog.init(postHogKey, {
            api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
            person_profiles: 'always', // or 'always' to create profiles for anonymous users as well
            capture_pageview: false, // Disable automatic pageview capture, as we capture manually
            capture_pageleave: true, // Capture pageleave events
        });
    }
}

function PostHogProvider({ children }: { children: React.ReactNode }) {
    const postHogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;

    useEffect(() => {
        ensurePostHogInitialized();
    }, []);

    if (!postHogKey) {
        return <>{children}</>;
    }

    return (
        <PHProvider client={posthog}>
            <SuspendedPostHogPageView />
            {children}
        </PHProvider>
    );
}

function PostHogPageView() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const posthogClient = usePostHog();

    // Track pageviews
    useEffect(() => {
        ensurePostHogInitialized();
        if (pathname && posthogClient) {
            let url = window.origin + pathname;
            if (searchParams.toString()) {
                url = url + "?" + searchParams.toString();
            }

            capturePostHogEvent(posthogClient, '$pageview', { '$current_url': url });
        }
    }, [pathname, searchParams, posthogClient]);

    return null;
}

// Wrap PostHogPageView in Suspense to avoid the useSearchParams usage above
// from de-opting the whole app into client-side rendering
// See: https://nextjs.org/docs/messages/deopted-into-client-rendering
function SuspendedPostHogPageView() {
    return (
        <Suspense fallback={null}>
            <PostHogPageView />
        </Suspense>
    )
}



function setupTestMocks() {
    if (typeof window === 'undefined') return;

    // Vibrate Mock
    const win = window as unknown as { __VIBRATE_CALLS__: unknown[] };
    if (!win.__VIBRATE_CALLS__) {
        win.__VIBRATE_CALLS__ = [];
    }
    try {
        Object.defineProperty(window.navigator, 'vibrate', {
            value: (pattern: number | number[]) => {
                win.__VIBRATE_CALLS__.push(pattern);
                return true;
            },
            configurable: true,
            writable: true
        });
    } catch (e) {
        console.error('Failed to mock navigator.vibrate:', e);
    }
}

export function Providers({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    useEffect(() => {
        // Mocks for headless environments
        if (typeof window !== 'undefined' && window.location.search.includes('testMode=true')) {
            setupTestMocks();
        }
    }, []);

    return (
        <PostHogProvider>
            <GlobalTimer />
            <RouterProvider navigate={router.push}>
                <ThemeProvider attribute="class" scriptProps={{ 'data-cfasync': 'false' }}>
                    {children}
                </ThemeProvider>
            </RouterProvider>
        </PostHogProvider>
    )
}
