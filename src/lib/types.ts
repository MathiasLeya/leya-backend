/**
 * Types de domaine Leya (Phase 0).
 * Les phases suivantes ajouteront properties, reservations, cleaning_jobs, etc.
 */

export type Role = "admin" | "staff";

export interface Agency {
  id: string;
  name: string;
  owner_user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: string;
  villa_quantity: number;
  subscription_status: string;
  created_at: string;
}

export interface Profile {
  id: string;
  agency_id: string;
  role: Role;
  name: string | null;
  email: string | null;
  created_at: string;
}
