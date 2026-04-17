'use client';

import { useState, useEffect } from 'react';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface MetaOptions {
  categories: string[];
  statuses: string[];
  states: string[];
  loading: boolean;
}

export function useMetaOptions(): MetaOptions {
  const [categories, setCategories] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [catRes, statRes, stateRes] = await Promise.all([
          fetch(`${BASE_URL}/meta/categories`),
          fetch(`${BASE_URL}/meta/order-statuses`),
          fetch(`${BASE_URL}/meta/customer-states`),
        ]);
        const [catData, statData, stateData] = await Promise.all([
          catRes.json(),
          statRes.json(),
          stateRes.json(),
        ]);
        setCategories(catData.categories ?? []);
        setStatuses(statData.statuses ?? []);
        setStates(stateData.states ?? []);
      } catch {
        // fallback silently — filters still work with empty options
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { categories, statuses, states, loading };
}
