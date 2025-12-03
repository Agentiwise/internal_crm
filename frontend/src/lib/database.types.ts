export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          created_at: string
          created_by: string | null
          description: string
          id: string
          merchant_id: string
          metadata: Json | null
          related_entity_id: string | null
          related_entity_type: string | null
          subject: string | null
        }
        Insert: {
          activity_type: string
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          merchant_id: string
          metadata?: Json | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          subject?: string | null
        }
        Update: {
          activity_type?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          merchant_id?: string
          metadata?: Json | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      contacts: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string
          first_name: string
          id: string
          is_primary: boolean
          last_name: string
          merchant_id: string
          phone: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email: string
          first_name: string
          id?: string
          is_primary?: boolean
          last_name: string
          merchant_id: string
          phone?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string
          first_name?: string
          id?: string
          is_primary?: boolean
          last_name?: string
          merchant_id?: string
          phone?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      merchants: {
        Row: {
          assigned_sales_rep: string | null
          assigned_support_rep: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          industry: string | null
          legal_entity_name: string | null
          merchant_id: string
          merchant_name: string
          monthly_volume: number | null
          onboarded_at: string | null
          status: string
          updated_at: string
          updated_by: string | null
          website: string | null
        }
        Insert: {
          assigned_sales_rep?: string | null
          assigned_support_rep?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          industry?: string | null
          legal_entity_name?: string | null
          merchant_id: string
          merchant_name: string
          monthly_volume?: number | null
          onboarded_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          assigned_sales_rep?: string | null
          assigned_support_rep?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          industry?: string | null
          legal_entity_name?: string | null
          merchant_id?: string
          merchant_name?: string
          monthly_volume?: number | null
          onboarded_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          merchant_id: string
          priority: string
          resolved_at: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          merchant_id: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject: string
          ticket_number?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          merchant_id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          due_date: string | null
          id: string
          merchant_id: string
          priority: string
          status: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          merchant_id: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          merchant_id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          customer_email: string | null
          id: string
          merchant_id: string
          payment_method: string | null
          status: string
          transaction_date: string
          transaction_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          id?: string
          merchant_id: string
          payment_method?: string | null
          status: string
          transaction_date: string
          transaction_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          id?: string
          merchant_id?: string
          payment_method?: string | null
          status?: string
          transaction_date?: string
          transaction_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          role: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      merchant_summary: {
        Row: {
          assigned_sales_rep: string | null
          assigned_support_rep: string | null
          created_at: string | null
          id: string | null
          industry: string | null
          last_activity_at: string | null
          legal_entity_name: string | null
          merchant_id: string | null
          merchant_name: string | null
          monthly_volume: number | null
          onboarded_at: string | null
          open_tickets: number | null
          pending_tasks: number | null
          sales_rep_name: string | null
          status: string | null
          support_rep_name: string | null
          transactions_30d: number | null
          updated_at: string | null
          volume_30d: number | null
          website: string | null
        }
        Relationships: []
      }
      my_merchants: {
        Row: {
          assigned_sales_rep: string | null
          assigned_support_rep: string | null
          created_at: string | null
          id: string | null
          industry: string | null
          last_activity_at: string | null
          legal_entity_name: string | null
          merchant_id: string | null
          merchant_name: string | null
          monthly_volume: number | null
          onboarded_at: string | null
          open_tickets: number | null
          pending_tasks: number | null
          sales_rep_name: string | null
          status: string | null
          support_rep_name: string | null
          transactions_30d: number | null
          updated_at: string | null
          volume_30d: number | null
          website: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_dashboard_stats: { Args: Record<string, never>; Returns: Json }
      get_merchant_activities: {
        Args: { merchant_uuid: string; page_num?: number; page_size?: number }
        Returns: Json
      }
      get_merchant_details: { Args: { merchant_uuid: string }; Returns: Json }
      get_merchant_tickets: {
        Args: {
          merchant_uuid: string
          page_num?: number
          page_size?: number
          status_filter?: string
        }
        Returns: Json
      }
      get_merchant_transactions: {
        Args: {
          end_date?: string
          merchant_uuid: string
          page_num?: number
          page_size?: number
          start_date?: string
          status_filter?: string
        }
        Returns: Json
      }
      get_user_role: { Args: Record<string, never>; Returns: string }
      search_merchants: {
        Args: {
          assigned_to_filter?: string
          page_num?: number
          page_size?: number
          search_query?: string
          status_filter?: string
        }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
export type Views<T extends keyof Database['public']['Views']> = Database['public']['Views'][T]['Row']

// Convenient type aliases
export type User = Tables<'users'>
export type Merchant = Tables<'merchants'>
export type Contact = Tables<'contacts'>
export type Transaction = Tables<'transactions'>
export type SupportTicket = Tables<'support_tickets'>
export type Activity = Tables<'activities'>
export type Task = Tables<'tasks'>
export type MerchantSummary = Views<'merchant_summary'>

export type UserRole = 'sales' | 'support' | 'ops'
export type MerchantStatus = 'active' | 'inactive' | 'suspended' | 'churned'
export type TicketStatus = 'open' | 'in_progress' | 'waiting_on_customer' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'
export type ActivityType = 'note' | 'call' | 'email' | 'meeting' | 'status_change' | 'system'
