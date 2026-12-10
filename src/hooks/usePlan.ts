import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

export type Plan = 'free' | 'pro' | 'lifetime';

export function usePlan(user: User | null) {
  const [plan, setPlan] = useState<Plan>('free');
  const [loading, setLoading] = useState(true);

  const loadPlan = useCallback(async () => {
    if (!user) {
      setPlan('free');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('plan')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error loading plan:', error);
        setPlan('free');
      } else if (data) {
        setPlan((data.plan as Plan) ?? 'free');
      } else {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({});
        if (insertError) {
          console.error('Error creating profile:', insertError);
        }
        setPlan('free');
      }
    } catch (err) {
      console.error('Failed to load plan:', err);
      setPlan('free');
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const isPro = plan === 'pro' || plan === 'lifetime';

  return { plan, isPro, loading, refreshPlan: loadPlan };
}
