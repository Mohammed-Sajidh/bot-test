import { FBLead } from "../types";

/**
 * Synchronizes captured leads with the backend PostgreSQL database.
 */
export const syncLeadsToBackend = async (leads: FBLead[]): Promise<{ success: boolean; count: number }> => {
  try {
    const response = await fetch('/api/leads/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leads }),
    });

    if (!response.ok) throw new Error(`Sync failed: ${response.statusText}`);

    const result = await response.json();
    return { success: true, count: result.count || leads.length };
  } catch (error) {
    console.error("Database sync error:", error);
    return { success: false, count: 0 };
  }
};

/**
 * Interface with the Facebook Graph API to retrieve available lead forms.
 */
export const fetchFBLeadsFromGraph = async (pageId: string, accessToken: string): Promise<FBLead[]> => {
  try {
    const response = await fetch(`https://graph.facebook.com/v18.0/${pageId}/leadgen_forms?access_token=${accessToken}`);
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("Graph API error:", error);
    return [];
  }
};