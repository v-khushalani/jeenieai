export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      pyq_practice_copies: {
        Row: { exam: string; year: number; session: string; sha256: string; pages: number; url: string; status: string; question_ids: string[] }
        Insert: never
        Update: never
        Relationships: []
      }
      shift_attempts: {
        Row: {user_id:string;id:string;paper:string;state:Json;revision:string;created_at:string}
        Insert: {user_id:string;id:string;paper:string;state:Json;revision:string}
        Update: {state:Json;revision:string}
        Relationships: []
      }
      student_exam_targets: {
        Row: {user_id:string;exam:string;target_date:string}
        Insert: {user_id:string;exam:string;target_date:string}
        Update: {target_date:string}
        Relationships: []
      }
      pyq_originals: {
        Row: { exam: string; year: number; session: string; sha256: string; pages: number; url: string; incomplete: boolean; stored: boolean; question_ids: string[] }
        Insert: never
        Update: never
        Relationships: []
      }
      pyq_question_order: {
        Row: { paper_sha256: string; ordinal: number; official_id: string | null; question_id: string | null }
        Insert: never
        Update: never
        Relationships: []
      }
      _backup_questions_chapter_reconcile: {
        Row: {
          backed_up_at: string | null
          old_batch_id: string | null
          old_chapter: string | null
          old_subject: string | null
          question_id: string
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          old_batch_id?: string | null
          old_chapter?: string | null
          old_subject?: string | null
          question_id: string
        }
        Update: {
          backed_up_at?: string | null
          old_batch_id?: string | null
          old_chapter?: string | null
          old_subject?: string | null
          question_id?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          body: string
          created_at: string | null
          created_by: string | null
          id: string
          message: string | null
          scheduled_at: string | null
          scheduled_for: string | null
          sent_at: string | null
          sent_by: string | null
          status: string | null
          target_audience: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          message?: string | null
          scheduled_at?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string | null
          target_audience?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          message?: string | null
          scheduled_at?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string | null
          target_audience?: string | null
          title?: string
        }
        Relationships: []
      }
      ai_request_log: {
        Row: {
          created_at: string
          estimated_cost_inr: number | null
          fallback_used: string | null
          had_image: boolean
          id: string
          input_tokens: number | null
          latency_ms: number | null
          mode: string
          mode_source: string
          model: string
          output_tokens: number | null
          subject: string | null
          tier: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimated_cost_inr?: number | null
          fallback_used?: string | null
          had_image?: boolean
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          mode: string
          mode_source?: string
          model: string
          output_tokens?: number | null
          subject?: string | null
          tier: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          estimated_cost_inr?: number | null
          fallback_used?: string | null
          had_image?: boolean
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          mode?: string
          mode_source?: string
          model?: string
          output_tokens?: number | null
          subject?: string | null
          tier?: string
          user_id?: string | null
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string | null
          code: string
          color: string | null
          created_at: string | null
          criteria: Json | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          points_required: number | null
          points_reward: number | null
          rarity: string
          requirement_type: string
          requirement_value: number
          sort_order: number
          tier: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          code: string
          color?: string | null
          created_at?: string | null
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          points_required?: number | null
          points_reward?: number | null
          rarity?: string
          requirement_type?: string
          requirement_value?: number
          sort_order?: number
          tier?: string | null
        }
        Update: {
          category?: string | null
          code?: string
          color?: string | null
          created_at?: string | null
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          points_required?: number | null
          points_reward?: number | null
          rarity?: string
          requirement_type?: string
          requirement_value?: number
          sort_order?: number
          tier?: string | null
        }
        Relationships: []
      }
      batch_subjects: {
        Row: {
          batch_id: string
          created_at: string | null
          display_order: number | null
          id: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          subject: string
        }
        Update: {
          batch_id?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_subjects_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      batches: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          exam_type: string
          grade: number
          id: string
          is_active: boolean | null
          is_free: boolean | null
          name: string
          offer_price: number | null
          price: number | null
          slug: string | null
          updated_at: string | null
          validity_days: number | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          exam_type: string
          grade: number
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name: string
          offer_price?: number | null
          price?: number | null
          slug?: string | null
          updated_at?: string | null
          validity_days?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          exam_type?: string
          grade?: number
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name?: string
          offer_price?: number | null
          price?: number | null
          slug?: string | null
          updated_at?: string | null
          validity_days?: number | null
        }
        Relationships: []
      }
      battle_answers: {
        Row: {
          answered_at: string
          battle_id: string
          id: string
          is_correct: boolean
          numerical_answer: number | null
          points: number
          question_id: string
          selected_options: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          battle_id: string
          id?: string
          is_correct?: boolean
          numerical_answer?: number | null
          points?: number
          question_id: string
          selected_options?: string[] | null
          user_id: string
        }
        Update: {
          answered_at?: string
          battle_id?: string
          id?: string
          is_correct?: boolean
          numerical_answer?: number | null
          points?: number
          question_id?: string
          selected_options?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_answers_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "battle_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "battle_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "battle_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_players: {
        Row: {
          battle_id: string
          correct_count: number
          display_name: string | null
          finished_at: string | null
          id: string
          joined_at: string
          score: number
          streak: number
          user_id: string
          wrong_count: number
        }
        ComputedFields: never
        Insert: {
          battle_id: string
          correct_count?: number
          display_name?: string | null
          finished_at?: string | null
          id?: string
          joined_at?: string
          score?: number
          streak?: number
          user_id: string
          wrong_count?: number
        }
        Update: {
          battle_id?: string
          correct_count?: number
          display_name?: string | null
          finished_at?: string | null
          id?: string
          joined_at?: string
          score?: number
          streak?: number
          user_id?: string
          wrong_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "battle_players_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "battle_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_rewards: {
        Row: {
          battle_id: string
          claimed_at: string | null
          created_at: string
          id: string
          points: number
          reward_type: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          battle_id: string
          claimed_at?: string | null
          created_at?: string
          id?: string
          points?: number
          reward_type?: string
          title?: string
          user_id: string
        }
        Update: {
          battle_id?: string
          claimed_at?: string | null
          created_at?: string
          id?: string
          points?: number
          reward_type?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_rewards_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "battle_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      battle_sessions: {
        Row: {
          chapter: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          difficulty: string | null
          expires_at: string
          id: string
          max_players: number
          question_ids: string[]
          started_at: string | null
          status: string
          subject: string | null
          topic_id: string | null
          updated_at: string
          winner_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          chapter?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          difficulty?: string | null
          expires_at?: string
          id?: string
          max_players?: number
          question_ids?: string[]
          started_at?: string | null
          status?: string
          subject?: string | null
          topic_id?: string | null
          updated_at?: string
          winner_user_id?: string | null
        }
        Update: {
          chapter?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          difficulty?: string | null
          expires_at?: string
          id?: string
          max_players?: number
          question_ids?: string[]
          started_at?: string | null
          status?: string
          subject?: string | null
          topic_id?: string | null
          updated_at?: string
          winner_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "battle_sessions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          batch_id: string | null
          chapter_name: string | null
          chapter_number: number | null
          class_level: number | null
          created_at: string | null
          description: string | null
          exam_relevance: Database["public"]["Enums"]["exam_code"][] | null
          id: string
          is_active: boolean | null
          is_free: boolean | null
          name: string | null
          slug: string | null
          subject: string | null
          subject_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          chapter_name?: string | null
          chapter_number?: number | null
          class_level?: number | null
          created_at?: string | null
          description?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name?: string | null
          slug?: string | null
          subject?: string | null
          subject_id?: string | null
          updated_at?: string | null
        }
        Update: {
          batch_id?: string | null
          chapter_name?: string | null
          chapter_number?: number | null
          class_level?: number | null
          created_at?: string | null
          description?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name?: string | null
          slug?: string | null
          subject?: string | null
          subject_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapters_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chapters_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      class_logs: {
        Row: {
          chapter_id: string | null
          chapter_name: string | null
          created_at: string
          id: string
          logged_date: string
          notes: string | null
          recap_test_session_id: string | null
          source: string
          subject: string
          topic_id: string | null
          topic_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          chapter_name?: string | null
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          recap_test_session_id?: string | null
          source?: string
          subject: string
          topic_id?: string | null
          topic_name?: string | null
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          chapter_name?: string | null
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          recap_test_session_id?: string | null
          source?: string
          subject?: string
          topic_id?: string | null
          topic_name?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_logs_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_logs_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "class_logs_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          accepted_reply_id: string | null
          body: string | null
          created_at: string
          goal_exam: string | null
          grade: number | null
          id: string
          image_url: string | null
          is_hidden: boolean
          is_solved: boolean
          post_type: string
          question_id: string | null
          reply_count: number
          report_count: number
          subject: string | null
          title: string
          updated_at: string
          upvotes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_reply_id?: string | null
          body?: string | null
          created_at?: string
          goal_exam?: string | null
          grade?: number | null
          id?: string
          image_url?: string | null
          is_hidden?: boolean
          is_solved?: boolean
          post_type?: string
          question_id?: string | null
          reply_count?: number
          report_count?: number
          subject?: string | null
          title: string
          updated_at?: string
          upvotes?: number
          user_id: string
        }
        Update: {
          accepted_reply_id?: string | null
          body?: string | null
          created_at?: string
          goal_exam?: string | null
          grade?: number | null
          id?: string
          image_url?: string | null
          is_hidden?: boolean
          is_solved?: boolean
          post_type?: string
          question_id?: string | null
          reply_count?: number
          report_count?: number
          subject?: string | null
          title?: string
          updated_at?: string
          upvotes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_posts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      community_replies: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          is_accepted: boolean
          is_hidden: boolean
          parent_reply_id: string | null
          points_awarded: boolean
          post_id: string
          report_count: number
          upvotes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_accepted?: boolean
          is_hidden?: boolean
          parent_reply_id?: string | null
          points_awarded?: boolean
          post_id: string
          report_count?: number
          upvotes?: number
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_accepted?: boolean
          is_hidden?: boolean
          parent_reply_id?: string | null
          points_awarded?: boolean
          post_id?: string
          report_count?: number
          upvotes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_replies_parent_reply_id_fkey"
            columns: ["parent_reply_id"]
            isOneToOne: false
            referencedRelation: "community_replies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_replies_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reports: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          reason: string
          reply_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          reason: string
          reply_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          reason?: string
          reply_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reply_id_fkey"
            columns: ["reply_id"]
            isOneToOne: false
            referencedRelation: "community_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      community_votes: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          reply_id: string | null
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          reply_id?: string | null
          user_id: string
          value?: number
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          reply_id?: string | null
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_votes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_votes_reply_id_fkey"
            columns: ["reply_id"]
            isOneToOne: false
            referencedRelation: "community_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      concept_maps: {
        Row: {
          chapter_id: string | null
          created_at: string | null
          created_by: string | null
          edges: Json | null
          id: string
          is_published: boolean | null
          nodes: Json | null
          subject: string | null
          title: string
          topic_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          created_at?: string | null
          created_by?: string | null
          edges?: Json | null
          id?: string
          is_published?: boolean | null
          nodes?: Json | null
          subject?: string | null
          title: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string | null
          created_at?: string | null
          created_by?: string | null
          edges?: Json | null
          id?: string
          is_published?: boolean | null
          nodes?: Json | null
          subject?: string | null
          title?: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "concept_maps_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "concept_maps_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "concept_maps_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      concepts: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          name: string
          topic_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          name: string
          topic_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          name?: string
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "concepts_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      conversion_prompts: {
        Row: {
          action_taken: string | null
          converted: boolean | null
          id: string
          prompt_type: string
          shown_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          converted?: boolean | null
          id?: string
          prompt_type: string
          shown_at?: string | null
          user_id: string
        }
        Update: {
          action_taken?: string | null
          converted?: boolean | null
          id?: string
          prompt_type?: string
          shown_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      daily_missions: {
        Row: {
          blocks: NonNullable<Json>
          completed_at: string | null
          completed_blocks: number
          created_at: string
          generated_at: string
          id: string
          mission_date: string
          prep_mode: string
          reasoning: string | null
          started_at: string | null
          status: string
          total_minutes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          completed_at?: string | null
          completed_blocks?: number
          created_at?: string
          generated_at?: string
          id?: string
          mission_date?: string
          prep_mode: string
          reasoning?: string | null
          started_at?: string | null
          status?: string
          total_minutes: number
          updated_at?: string
          user_id: string
        }
        Update: {
          blocks?: NonNullable<Json>
          completed_at?: string | null
          completed_blocks?: number
          created_at?: string
          generated_at?: string
          id?: string
          mission_date?: string
          prep_mode?: string
          reasoning?: string | null
          started_at?: string | null
          status?: string
          total_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_progress: {
        Row: {
          accuracy_7day: number | null
          created_at: string | null
          daily_target: number | null
          date: string
          id: string
          points_earned: number | null
          questions_attempted: number | null
          questions_completed: number | null
          questions_correct: number | null
          target_met: boolean | null
          total_study_time: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy_7day?: number | null
          created_at?: string | null
          daily_target?: number | null
          date: string
          id?: string
          points_earned?: number | null
          questions_attempted?: number | null
          questions_completed?: number | null
          questions_correct?: number | null
          target_met?: boolean | null
          total_study_time?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accuracy_7day?: number | null
          created_at?: string | null
          daily_target?: number | null
          date?: string
          id?: string
          points_earned?: number | null
          questions_attempted?: number | null
          questions_completed?: number | null
          questions_correct?: number | null
          target_met?: boolean | null
          total_study_time?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      draw_entries: {
        Row: {
          created_at: string
          draw_month: string
          entries: number
          id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draw_month: string
          entries?: number
          id?: string
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          draw_month?: string
          entries?: number
          id?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      educator_content: {
        Row: {
          approval_status: string
          chapter_id: string | null
          content_type: string
          created_at: string | null
          description: string | null
          display_order: number | null
          duration: number | null
          educator_id: string
          embed_url: string | null
          file_path: string | null
          file_url: string | null
          grade: number | null
          id: string
          is_active: boolean | null
          is_premium: boolean | null
          original_filename: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          subject: string | null
          submitted_at: string
          thumbnail_url: string | null
          title: string
          topic_id: string | null
          updated_at: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          chapter_id?: string | null
          content_type: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration?: number | null
          educator_id: string
          embed_url?: string | null
          file_path?: string | null
          file_url?: string | null
          grade?: number | null
          id?: string
          is_active?: boolean | null
          is_premium?: boolean | null
          original_filename?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject?: string | null
          submitted_at?: string
          thumbnail_url?: string | null
          title: string
          topic_id?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          approval_status?: string
          chapter_id?: string | null
          content_type?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration?: number | null
          educator_id?: string
          embed_url?: string | null
          file_path?: string | null
          file_url?: string | null
          grade?: number | null
          id?: string
          is_active?: boolean | null
          is_premium?: boolean | null
          original_filename?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject?: string | null
          submitted_at?: string
          thumbnail_url?: string | null
          title?: string
          topic_id?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "educator_content_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "educator_content_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "educator_content_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_config: {
        Row: {
          config: Json | null
          exam_code: string
          exam_date: string | null
          exam_name: string
          id: string
          is_active: boolean | null
          registration_deadline: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          config?: Json | null
          exam_code: string
          exam_date?: string | null
          exam_name: string
          id?: string
          is_active?: boolean | null
          registration_deadline?: string | null
          updated_at?: string | null
        }
        Update: {
          config?: Json | null
          exam_code?: string
          exam_date?: string | null
          exam_name?: string
          id?: string
          is_active?: boolean | null
          registration_deadline?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      extracted_questions_queue: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          page_number: number | null
          parsed_question: Json | null
          promoted_question_id: string | null
          raw_data: NonNullable<Json>
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_file: string | null
          status: Database["public"]["Enums"]["staging_status"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          page_number?: number | null
          parsed_question?: Json | null
          promoted_question_id?: string | null
          raw_data: NonNullable<Json>
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_file?: string | null
          status?: Database["public"]["Enums"]["staging_status"] | null
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          page_number?: number | null
          parsed_question?: Json | null
          promoted_question_id?: string | null
          raw_data?: NonNullable<Json>
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_file?: string | null
          status?: Database["public"]["Enums"]["staging_status"] | null
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          category: string | null
          config: Json | null
          description: string | null
          flag_key: string
          id: string
          is_enabled: boolean | null
          label: string | null
          rollout_percentage: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          config?: Json | null
          description?: string | null
          flag_key: string
          id?: string
          is_enabled?: boolean | null
          label?: string | null
          rollout_percentage?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          config?: Json | null
          description?: string | null
          flag_key?: string
          id?: string
          is_enabled?: boolean | null
          label?: string | null
          rollout_percentage?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      group_tests: {
        Row: {
          batch_id: string | null
          chapter_names: Json | null
          code: string | null
          created_at: string | null
          created_by: string | null
          duration_minutes: number | null
          ends_at: string | null
          exam_pattern: string | null
          host_id: string | null
          id: string
          is_active: boolean | null
          question_ids: Json | null
          starts_at: string | null
          status: string | null
          subject: string | null
          test_code: string | null
          time_limit: number | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          chapter_names?: Json | null
          code?: string | null
          created_at?: string | null
          created_by?: string | null
          duration_minutes?: number | null
          ends_at?: string | null
          exam_pattern?: string | null
          host_id?: string | null
          id?: string
          is_active?: boolean | null
          question_ids?: Json | null
          starts_at?: string | null
          status?: string | null
          subject?: string | null
          test_code?: string | null
          time_limit?: number | null
          title?: string | null
        }
        Update: {
          batch_id?: string | null
          chapter_names?: Json | null
          code?: string | null
          created_at?: string | null
          created_by?: string | null
          duration_minutes?: number | null
          ends_at?: string | null
          exam_pattern?: string | null
          host_id?: string | null
          id?: string
          is_active?: boolean | null
          question_ids?: Json | null
          starts_at?: string | null
          status?: string | null
          subject?: string | null
          test_code?: string | null
          time_limit?: number | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "group_tests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      import_jobs: {
        Row: {
          chapters_created: number | null
          created_at: string | null
          created_by: string | null
          dataset_path: string | null
          error: string | null
          finished_at: string | null
          id: string
          imported: number | null
          options: Json | null
          skip_reasons: Json | null
          skipped: number | null
          source: string | null
          started_at: string | null
          status: string | null
          topics_created: number | null
          total: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chapters_created?: number | null
          created_at?: string | null
          created_by?: string | null
          dataset_path?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          imported?: number | null
          options?: Json | null
          skip_reasons?: Json | null
          skipped?: number | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          topics_created?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          chapters_created?: number | null
          created_at?: string | null
          created_by?: string | null
          dataset_path?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          imported?: number | null
          options?: Json | null
          skip_reasons?: Json | null
          skipped?: number | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          topics_created?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      league_members: {
        Row: {
          final_rank: number | null
          id: string
          joined_at: string
          league_id: string
          next_tier: string | null
          updated_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          final_rank?: number | null
          id?: string
          joined_at?: string
          league_id: string
          next_tier?: string | null
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          final_rank?: number | null
          id?: string
          joined_at?: string
          league_id?: string
          next_tier?: string | null
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "league_members_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          created_at: string
          cycle_end: string
          cycle_start: string
          id: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cycle_end: string
          cycle_start: string
          id?: string
          tier?: string
        }
        Update: {
          created_at?: string
          cycle_end?: string
          cycle_start?: string
          id?: string
          tier?: string
        }
        Relationships: []
      }
      payment_audit: {
        Row: {
          changed_by_user: string | null
          created_at: string | null
          id: string
          payment_id: string | null
          payment_table: string | null
          razorpay_order_id: string | null
          status_from: string | null
          status_to: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by_user?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          payment_table?: string | null
          razorpay_order_id?: string | null
          status_from?: string | null
          status_to?: string | null
        }
        Update: {
          changed_by_user?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          payment_table?: string | null
          razorpay_order_id?: string | null
          status_from?: string | null
          status_to?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          batch_id: string | null
          created_at: string | null
          currency: string | null
          discount_applied: number | null
          id: string
          metadata: Json | null
          plan_duration: number | null
          plan_id: string | null
          promo_code_id: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          batch_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_applied?: number | null
          id?: string
          metadata?: Json | null
          plan_duration?: number | null
          plan_id?: string | null
          promo_code_id?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          batch_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_applied?: number | null
          id?: string
          metadata?: Json | null
          plan_duration?: number | null
          plan_id?: string | null
          promo_code_id?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      points_log: {
        Row: {
          action_type: string
          created_at: string | null
          description: string | null
          id: string
          points: number
          reference_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string | null
          description?: string | null
          id?: string
          points: number
          reference_id?: string | null
          user_id: string
        }
        Update: {
          action_type?: string
          created_at?: string | null
          description?: string | null
          id?: string
          points?: number
          reference_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          city: string | null
          created_at: string | null
          current_streak: number | null
          daily_goal: number | null
          daily_question_limit: number | null
          daily_study_minutes: number
          daily_xp: number
          daily_xp_date: string | null
          educator_approved: boolean
          email: string | null
          full_name: string | null
          goal_exam: string | null
          goal_locked: boolean | null
          goal_locked_at: string | null
          grade: number | null
          id: string
          is_premium: boolean | null
          last_activity: string | null
          last_activity_date: string | null
          last_streak_date: string | null
          level: string | null
          level_progress: number | null
          longest_streak: number | null
          onboarding_completed: boolean | null
          overall_accuracy: number | null
          pending_streak_repair: number
          pending_streak_repair_date: string | null
          phone: string | null
          prep_mode: string
          prep_mode_set_at: string | null
          questions_today: number | null
          referral_code: string | null
          smart_goal_enabled: boolean | null
          state: string | null
          streak_freeze_available: boolean | null
          subjects: string[] | null
          subscription_end_date: string | null
          subscription_plan: string | null
          subscription_status: string | null
          subscription_tier: string
          target_exam: string | null
          target_exam_date: string | null
          target_rank: number | null
          total_points: number | null
          total_questions_solved: number | null
          total_study_time: number | null
          trial_ends_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          current_streak?: number | null
          daily_goal?: number | null
          daily_question_limit?: number | null
          daily_study_minutes?: number
          daily_xp?: number
          daily_xp_date?: string | null
          educator_approved?: boolean
          email?: string | null
          full_name?: string | null
          goal_exam?: string | null
          goal_locked?: boolean | null
          goal_locked_at?: string | null
          grade?: number | null
          id: string
          is_premium?: boolean | null
          last_activity?: string | null
          last_activity_date?: string | null
          last_streak_date?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          onboarding_completed?: boolean | null
          overall_accuracy?: number | null
          pending_streak_repair?: number
          pending_streak_repair_date?: string | null
          phone?: string | null
          prep_mode?: string
          prep_mode_set_at?: string | null
          questions_today?: number | null
          referral_code?: string | null
          smart_goal_enabled?: boolean | null
          state?: string | null
          streak_freeze_available?: boolean | null
          subjects?: string[] | null
          subscription_end_date?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          subscription_tier?: string
          target_exam?: string | null
          target_exam_date?: string | null
          target_rank?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
          total_study_time?: number | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          current_streak?: number | null
          daily_goal?: number | null
          daily_question_limit?: number | null
          daily_study_minutes?: number
          daily_xp?: number
          daily_xp_date?: string | null
          educator_approved?: boolean
          email?: string | null
          full_name?: string | null
          goal_exam?: string | null
          goal_locked?: boolean | null
          goal_locked_at?: string | null
          grade?: number | null
          id?: string
          is_premium?: boolean | null
          last_activity?: string | null
          last_activity_date?: string | null
          last_streak_date?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          onboarding_completed?: boolean | null
          overall_accuracy?: number | null
          pending_streak_repair?: number
          pending_streak_repair_date?: string | null
          phone?: string | null
          prep_mode?: string
          prep_mode_set_at?: string | null
          questions_today?: number | null
          referral_code?: string | null
          smart_goal_enabled?: boolean | null
          state?: string | null
          streak_freeze_available?: boolean | null
          subjects?: string[] | null
          subscription_end_date?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          subscription_tier?: string
          target_exam?: string | null
          target_exam_date?: string | null
          target_rank?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
          total_study_time?: number | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          applicable_plan_ids: string[] | null
          code: string
          created_at: string | null
          current_redemptions: number | null
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_per_user: number | null
          max_redemptions: number | null
          min_amount: number | null
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          applicable_plan_ids?: string[] | null
          code: string
          created_at?: string | null
          current_redemptions?: number | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_per_user?: number | null
          max_redemptions?: number | null
          min_amount?: number | null
          starts_at?: string | null
        }
        Update: {
          applicable_plan_ids?: string[] | null
          code?: string
          created_at?: string | null
          current_redemptions?: number | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_per_user?: number | null
          max_redemptions?: number | null
          min_amount?: number | null
          starts_at?: string | null
        }
        Relationships: []
      }
      promo_redemptions: {
        Row: {
          created_at: string | null
          discount_applied: number | null
          id: string
          plan_id: string | null
          promo_code_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          discount_applied?: number | null
          id?: string
          plan_id?: string | null
          promo_code_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          discount_applied?: number | null
          id?: string
          plan_id?: string | null
          promo_code_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_redemptions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string | null
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string | null
          updated_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth?: string | null
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string | null
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      learning_events: {
        Row: {
          id: number
          event_id: string
          user_id: string
          question_id: string
          mode: string
          created_at: string
          is_correct: boolean | null
          time_spent: number | null
          test_session_id: string | null
          selected_option: string | null
          selected_options: string[] | null
          track: string | null
          scope: string | null
          ladder: Json | null
          task: string | null
        }
        Insert: never
        Update: never
        Relationships: [{
          foreignKeyName: "learning_events_question_id_fkey"
          columns: ["question_id"]
          isOneToOne: false
          referencedRelation: "questions"
          referencedColumns: ["id"]
        }]
      }
      question_attempts: {
        Row: {
          attempted_at: string | null
          created_at: string | null
          id: string
          is_correct: boolean | null
          mode: string | null
          points_earned: number | null
          question_id: string
          selected_option: string | null
          selected_options: string[] | null
          test_session_id: string | null
          time_spent: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string | null
          created_at?: string | null
          id?: string
          is_correct?: boolean | null
          mode?: string | null
          points_earned?: number | null
          question_id: string
          selected_option?: string | null
          selected_options?: string[] | null
          test_session_id?: string | null
          time_spent?: number | null
          user_id: string
        }
        Update: {
          attempted_at?: string | null
          created_at?: string | null
          id?: string
          is_correct?: boolean | null
          mode?: string | null
          points_earned?: number | null
          question_id?: string
          selected_option?: string | null
          selected_options?: string[] | null
          test_session_id?: string | null
          time_spent?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      question_edit_history: {
        Row: {
          created_at: string | null
          edited_by: string | null
          id: string
          previous_answer: string | null
          previous_explanation: string | null
          previous_options: Json | null
          previous_question: string | null
          question_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          edited_by?: string | null
          id?: string
          previous_answer?: string | null
          previous_explanation?: string | null
          previous_options?: Json | null
          previous_question?: string | null
          question_id?: string | null
        }
        Update: {
          created_at?: string | null
          edited_by?: string | null
          id?: string
          previous_answer?: string | null
          previous_explanation?: string | null
          previous_options?: Json | null
          previous_question?: string | null
          question_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_edit_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_edit_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      question_reports: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          question_id: string
          reason: string
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          question_id: string
          reason: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          question_id?: string
          reason?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      question_walkthroughs: {
        Row: {
          created_at: string
          id: string
          is_verified: boolean
          model: string | null
          question_id: string
          steps: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_verified?: boolean
          model?: string | null
          question_id: string
          steps: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_verified?: boolean
          model?: string | null
          question_id?: string
          steps?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_walkthroughs_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_walkthroughs_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          batch_id: string | null
          chapter: string | null
          chapter_id: string | null
          class_level: number | null
          concept_id: string | null
          content_hash: string | null
          correct_answer: string | null
          correct_option: string | null
          correct_options: string[] | null
          created_at: string | null
          difficulty: string | null
          difficulty_jee_mains:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          difficulty_neet:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          exam: string | null
          exam_relevance: Database["public"]["Enums"]["exam_code"][] | null
          explanation: string | null
          explanation_image_url: string | null
          id: string
          is_active: boolean | null
          is_pyq: boolean | null
          is_verified: boolean | null
          language: string | null
          numerical_answer: number | null
          numerical_tolerance: number | null
          option_a: string | null
          option_a_image_url: string | null
          option_b: string | null
          option_b_image_url: string | null
          option_c: string | null
          option_c_image_url: string | null
          option_d: string | null
          option_d_image_url: string | null
          options: Json | null
          pyq_exam: string | null
          pyq_session: string | null
          pyq_year: number | null
          question: string | null
          question_image_url: string | null
          question_text: string | null
          question_type: string | null
          source: string | null
          source_row_id: string | null
          subject: string | null
          subject_id: string | null
          text_quality: string | null
          topic: string | null
          topic_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          chapter?: string | null
          chapter_id?: string | null
          class_level?: number | null
          concept_id?: string | null
          content_hash?: string | null
          correct_answer?: string | null
          correct_option?: string | null
          correct_options?: string[] | null
          created_at?: string | null
          difficulty?: string | null
          difficulty_jee_mains?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          difficulty_neet?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          exam?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          explanation?: string | null
          explanation_image_url?: string | null
          id?: string
          is_active?: boolean | null
          is_pyq?: boolean | null
          is_verified?: boolean | null
          language?: string | null
          numerical_answer?: number | null
          numerical_tolerance?: number | null
          option_a?: string | null
          option_a_image_url?: string | null
          option_b?: string | null
          option_b_image_url?: string | null
          option_c?: string | null
          option_c_image_url?: string | null
          option_d?: string | null
          option_d_image_url?: string | null
          options?: Json | null
          pyq_exam?: string | null
          pyq_session?: string | null
          pyq_year?: number | null
          question?: string | null
          question_image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          source?: string | null
          source_row_id?: string | null
          subject?: string | null
          subject_id?: string | null
          text_quality?: string | null
          topic?: string | null
          topic_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          batch_id?: string | null
          chapter?: string | null
          chapter_id?: string | null
          class_level?: number | null
          concept_id?: string | null
          content_hash?: string | null
          correct_answer?: string | null
          correct_option?: string | null
          correct_options?: string[] | null
          created_at?: string | null
          difficulty?: string | null
          difficulty_jee_mains?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          difficulty_neet?:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          exam?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          explanation?: string | null
          explanation_image_url?: string | null
          id?: string
          is_active?: boolean | null
          is_pyq?: boolean | null
          is_verified?: boolean | null
          language?: string | null
          numerical_answer?: number | null
          numerical_tolerance?: number | null
          option_a?: string | null
          option_a_image_url?: string | null
          option_b?: string | null
          option_b_image_url?: string | null
          option_c?: string | null
          option_c_image_url?: string | null
          option_d?: string | null
          option_d_image_url?: string | null
          options?: Json | null
          pyq_exam?: string | null
          pyq_session?: string | null
          pyq_year?: number | null
          question?: string | null
          question_image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          source?: string | null
          source_row_id?: string | null
          subject?: string | null
          subject_id?: string | null
          text_quality?: string | null
          topic?: string | null
          topic_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "questions_concept_id_fkey"
            columns: ["concept_id"]
            isOneToOne: false
            referencedRelation: "concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          referral_code: string
          referred_id: string | null
          referred_user_id: string | null
          referrer_id: string
          reward_granted: boolean | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code: string
          referred_id?: string | null
          referred_user_id?: string | null
          referrer_id: string
          reward_granted?: boolean | null
          status?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code?: string
          referred_id?: string | null
          referred_user_id?: string | null
          referrer_id?: string
          reward_granted?: boolean | null
          status?: string | null
        }
        Relationships: []
      }
      revision_schedule: {
        Row: {
          chapter_id: string | null
          correct_streak: number
          created_at: string
          ease_factor: number
          id: string
          interval_days: number
          last_accuracy: number | null
          last_reviewed_at: string | null
          next_due_at: string
          reviews_count: number
          subject: string | null
          topic_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          correct_streak?: number
          created_at?: string
          ease_factor?: number
          id?: string
          interval_days?: number
          last_accuracy?: number | null
          last_reviewed_at?: string | null
          next_due_at?: string
          reviews_count?: number
          subject?: string | null
          topic_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          correct_streak?: number
          created_at?: string
          ease_factor?: number
          id?: string
          interval_days?: number
          last_accuracy?: number | null
          last_reviewed_at?: string | null
          next_due_at?: string
          reviews_count?: number
          subject?: string | null
          topic_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_claims: {
        Row: {
          claim_type: string
          created_at: string
          id: string
          item_id: string | null
          notes: string | null
          points_spent: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_type?: string
          created_at?: string
          id?: string
          item_id?: string | null
          notes?: string | null
          points_spent?: number
          status?: string
          user_id: string
        }
        Update: {
          claim_type?: string
          created_at?: string
          id?: string
          item_id?: string | null
          notes?: string | null
          points_spent?: number
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_claims_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "reward_store_items"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_store_items: {
        Row: {
          category: string
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          is_active: boolean
          mrp: number | null
          name: string
          podium_rank: number | null
          points_cost: number | null
          streak_required: number | null
          units_left: number
          units_total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          mrp?: number | null
          name: string
          podium_rank?: number | null
          points_cost?: number | null
          streak_required?: number | null
          units_left?: number
          units_total?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          mrp?: number | null
          name?: string
          podium_rank?: number | null
          points_cost?: number | null
          streak_required?: number | null
          units_left?: number
          units_total?: number
          updated_at?: string
        }
        Relationships: []
      }
      reward_vault_claims: {
        Row: {
          claim_date: string
          created_at: string
          id: string
          payload: NonNullable<Json>
          points_awarded: number
          rarity: string
          reward_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_date?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          points_awarded?: number
          rarity?: string
          reward_type: string
          user_id: string
        }
        Update: {
          claim_date?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          points_awarded?: number
          rarity?: string
          reward_type?: string
          user_id?: string
        }
        Relationships: []
      }
      study_notes: {
        Row: {
          chapter_id: string | null
          class_level: number | null
          content_md: string
          created_at: string | null
          created_by: string | null
          display_order: number | null
          exam_relevance: string[] | null
          id: string
          is_published: boolean | null
          reading_time_minutes: number | null
          subject: string | null
          title: string
          topic_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          class_level?: number | null
          content_md?: string
          created_at?: string | null
          created_by?: string | null
          display_order?: number | null
          exam_relevance?: string[] | null
          id?: string
          is_published?: boolean | null
          reading_time_minutes?: number | null
          subject?: string | null
          title: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string | null
          class_level?: number | null
          content_md?: string
          created_at?: string | null
          created_by?: string | null
          display_order?: number | null
          exam_relevance?: string[] | null
          id?: string
          is_published?: boolean | null
          reading_time_minutes?: number | null
          subject?: string | null
          title?: string
          topic_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "study_notes_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_notes_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "study_notes_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      study_plan_progress: {
        Row: {
          chapter_id: string | null
          completed_at: string
          id: string
          last_synced_at: string
          milestone: Database["public"]["Enums"]["roadmap_milestone"] | null
          plan_date: string
          progress_current: number
          progress_target: number
          status: Database["public"]["Enums"]["roadmap_status"]
          task_hash: string
          task_label: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          completed_at?: string
          id?: string
          last_synced_at?: string
          milestone?: Database["public"]["Enums"]["roadmap_milestone"] | null
          plan_date: string
          progress_current?: number
          progress_target?: number
          status?: Database["public"]["Enums"]["roadmap_status"]
          task_hash: string
          task_label?: string | null
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          completed_at?: string
          id?: string
          last_synced_at?: string
          milestone?: Database["public"]["Enums"]["roadmap_milestone"] | null
          plan_date?: string
          progress_current?: number
          progress_target?: number
          status?: Database["public"]["Enums"]["roadmap_status"]
          task_hash?: string
          task_label?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_plan_progress_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_plan_progress_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
        ]
      }
      study_plans: {
        Row: {
          created_at: string | null
          exam_date: string | null
          goal_exam: string | null
          hours_per_day: number | null
          id: string
          plan: Json | null
          target_rank: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          exam_date?: string | null
          goal_exam?: string | null
          hours_per_day?: number | null
          id?: string
          plan?: Json | null
          target_rank?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          exam_date?: string | null
          goal_exam?: string | null
          hours_per_day?: number | null
          id?: string
          plan?: Json | null
          target_rank?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          code: string | null
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          created_at: string | null
          currency: string | null
          description: string | null
          display_duration: string | null
          display_order: number | null
          duration_days: number
          features: Json | null
          id: string
          is_active: boolean | null
          is_best_value: boolean | null
          is_popular: boolean | null
          mrp_price: number | null
          name: string
          price: number
          razorpay_plan_id: string | null
          tagline: string | null
          tier: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_duration?: string | null
          display_order?: number | null
          duration_days: number
          features?: Json | null
          id: string
          is_active?: boolean | null
          is_best_value?: boolean | null
          is_popular?: boolean | null
          mrp_price?: number | null
          name: string
          price: number
          razorpay_plan_id?: string | null
          tagline?: string | null
          tier?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_duration?: string | null
          display_order?: number | null
          duration_days?: number
          features?: Json | null
          id?: string
          is_active?: boolean | null
          is_best_value?: boolean | null
          is_popular?: boolean | null
          mrp_price?: number | null
          name?: string
          price?: number
          razorpay_plan_id?: string | null
          tagline?: string | null
          tier?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          category: string
          created_at: string | null
          id: string
          level: Database["public"]["Enums"]["log_level"]
          message: string
          metadata: Json | null
          route: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          level?: Database["public"]["Enums"]["log_level"]
          message: string
          metadata?: Json | null
          route?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          level?: Database["public"]["Enums"]["log_level"]
          message?: string
          metadata?: Json | null
          route?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      test_attempt_violations: {
        Row: {
          auto_submitted: boolean
          created_at: string
          id: string
          mode: string
          occurred_at: string
          test_session_id: string | null
          user_id: string
          violation_count: number
          violation_type: string
        }
        ComputedFields: never
        Insert: {
          auto_submitted?: boolean
          created_at?: string
          id?: string
          mode: string
          occurred_at?: string
          test_session_id?: string | null
          user_id: string
          violation_count?: number
          violation_type: string
        }
        Update: {
          auto_submitted?: boolean
          created_at?: string
          id?: string
          mode?: string
          occurred_at?: string
          test_session_id?: string | null
          user_id?: string
          violation_count?: number
          violation_type?: string
        }
        Relationships: []
      }
      test_sessions: {
        Row: {
          accuracy: number | null
          answers: Json | null
          attempted_questions: number | null
          batch_id: string | null
          completed_at: string | null
          correct_answers: number | null
          created_at: string | null
          group_test_id: string | null
          id: string
          question_ids: Json | null
          score: number | null
          score_summary: Json | null
          started_at: string | null
          status: string | null
          subject: string | null
          test_type: string | null
          time_limit: number | null
          time_taken: number | null
          title: string | null
          total_questions: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          answers?: Json | null
          attempted_questions?: number | null
          batch_id?: string | null
          completed_at?: string | null
          correct_answers?: number | null
          created_at?: string | null
          group_test_id?: string | null
          id?: string
          question_ids?: Json | null
          score?: number | null
          score_summary?: Json | null
          started_at?: string | null
          status?: string | null
          subject?: string | null
          test_type?: string | null
          time_limit?: number | null
          time_taken?: number | null
          title?: string | null
          total_questions?: number | null
          user_id: string
        }
        Update: {
          accuracy?: number | null
          answers?: Json | null
          attempted_questions?: number | null
          batch_id?: string | null
          completed_at?: string | null
          correct_answers?: number | null
          created_at?: string | null
          group_test_id?: string | null
          id?: string
          question_ids?: Json | null
          score?: number | null
          score_summary?: Json | null
          started_at?: string | null
          status?: string | null
          subject?: string | null
          test_type?: string | null
          time_limit?: number | null
          time_taken?: number | null
          title?: string | null
          total_questions?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_sessions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_mastery: {
        Row: {
          accuracy: number | null
          id: string
          last_attempted: string | null
          mastery_level: number | null
          questions_attempted: number | null
          questions_correct: number | null
          topic_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          id?: string
          last_attempted?: string | null
          mastery_level?: number | null
          questions_attempted?: number | null
          questions_correct?: number | null
          topic_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accuracy?: number | null
          id?: string
          last_attempted?: string | null
          mastery_level?: number | null
          questions_attempted?: number | null
          questions_correct?: number | null
          topic_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_mastery_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          chapter_id: string | null
          created_at: string | null
          description: string | null
          difficulty_level: string | null
          display_order: number | null
          estimated_hours: number | null
          estimated_time: number | null
          exam_codes: string[]
          id: string
          is_active: boolean | null
          is_free: boolean | null
          name: string | null
          slug: string | null
          syllabus_status: string | null
          topic_code: string | null
          topic_name: string | null
          topic_number: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string | null
          display_order?: number | null
          estimated_hours?: number | null
          estimated_time?: number | null
          exam_codes?: string[]
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name?: string | null
          slug?: string | null
          syllabus_status?: string | null
          topic_code?: string | null
          topic_name?: string | null
          topic_number?: number | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string | null
          display_order?: number | null
          estimated_hours?: number | null
          estimated_time?: number | null
          exam_codes?: string[]
          id?: string
          is_active?: boolean | null
          is_free?: boolean | null
          name?: string | null
          slug?: string | null
          syllabus_status?: string | null
          topic_code?: string | null
          topic_name?: string | null
          topic_number?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "topics_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_batch_subscriptions: {
        Row: {
          batch_id: string
          created_at: string | null
          expires_at: string | null
          id: string
          payment_id: string | null
          starts_at: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          starts_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          starts_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_batch_subscriptions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_contracts: {
        Row: {
          created_at: string
          ends_on: string
          id: string
          kind: string
          reward_points: number
          starts_on: string
          status: string
          target_accuracy: number
          target_questions: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on?: string
          id?: string
          kind?: string
          reward_points?: number
          starts_on?: string
          status?: string
          target_accuracy?: number
          target_questions?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_on?: string
          id?: string
          kind?: string
          reward_points?: number
          starts_on?: string
          status?: string
          target_accuracy?: number
          target_questions?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_inventory: {
        Row: {
          created_at: string
          equipped: boolean
          id: string
          item_code: string
          item_type: string
          label: string | null
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipped?: boolean
          id?: string
          item_code: string
          item_type: string
          label?: string | null
          quantity?: number
          user_id: string
        }
        Update: {
          created_at?: string
          equipped?: boolean
          id?: string
          item_code?: string
          item_type?: string
          label?: string | null
          quantity?: number
          user_id?: string
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          body: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          link: string | null
          message: string | null
          notification_id: string | null
          title: string
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message?: string | null
          notification_id?: string | null
          title: string
          type?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message?: string | null
          notification_id?: string | null
          title?: string
          type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      content_health: {
        Row: {
          chapter_id: string | null
          chapter_name: string | null
          class_level: number | null
          hidden_questions: number | null
          subject: string | null
          total_questions: number | null
          usable_questions: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      my_profile: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          city: string | null
          created_at: string | null
          current_streak: number | null
          daily_goal: number | null
          daily_question_limit: number | null
          educator_approved: boolean | null
          email: string | null
          full_name: string | null
          goal_exam: string | null
          goal_locked: boolean | null
          goal_locked_at: string | null
          grade: number | null
          id: string | null
          is_premium: boolean | null
          last_activity: string | null
          last_activity_date: string | null
          last_streak_date: string | null
          level: string | null
          level_progress: number | null
          longest_streak: number | null
          onboarding_completed: boolean | null
          overall_accuracy: number | null
          phone: string | null
          questions_today: number | null
          referral_code: string | null
          smart_goal_enabled: boolean | null
          state: string | null
          streak_freeze_available: boolean | null
          subjects: string[] | null
          subscription_end_date: string | null
          subscription_plan: string | null
          subscription_status: string | null
          subscription_tier: string | null
          target_exam: string | null
          target_exam_date: string | null
          target_rank: number | null
          total_points: number | null
          total_questions_solved: number | null
          total_study_time: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          current_streak?: number | null
          daily_goal?: number | null
          daily_question_limit?: number | null
          educator_approved?: boolean | null
          email?: string | null
          full_name?: string | null
          goal_exam?: string | null
          goal_locked?: boolean | null
          goal_locked_at?: string | null
          grade?: number | null
          id?: string | null
          is_premium?: boolean | null
          last_activity?: string | null
          last_activity_date?: string | null
          last_streak_date?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          onboarding_completed?: boolean | null
          overall_accuracy?: number | null
          phone?: string | null
          questions_today?: number | null
          referral_code?: string | null
          smart_goal_enabled?: boolean | null
          state?: string | null
          streak_freeze_available?: boolean | null
          subjects?: string[] | null
          subscription_end_date?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          target_exam?: string | null
          target_exam_date?: string | null
          target_rank?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
          total_study_time?: number | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          current_streak?: number | null
          daily_goal?: number | null
          daily_question_limit?: number | null
          educator_approved?: boolean | null
          email?: string | null
          full_name?: string | null
          goal_exam?: string | null
          goal_locked?: boolean | null
          goal_locked_at?: string | null
          grade?: number | null
          id?: string | null
          is_premium?: boolean | null
          last_activity?: string | null
          last_activity_date?: string | null
          last_streak_date?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          onboarding_completed?: boolean | null
          overall_accuracy?: number | null
          phone?: string | null
          questions_today?: number | null
          referral_code?: string | null
          smart_goal_enabled?: boolean | null
          state?: string | null
          streak_freeze_available?: boolean | null
          subjects?: string[] | null
          subscription_end_date?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          target_exam?: string | null
          target_exam_date?: string | null
          target_rank?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
          total_study_time?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles_public: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          current_streak: number | null
          full_name: string | null
          id: string | null
          level: string | null
          level_progress: number | null
          longest_streak: number | null
          overall_accuracy: number | null
          total_points: number | null
          total_questions_solved: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          current_streak?: number | null
          full_name?: string | null
          id?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          overall_accuracy?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          current_streak?: number | null
          full_name?: string | null
          id?: string | null
          level?: string | null
          level_progress?: number | null
          longest_streak?: number | null
          overall_accuracy?: number | null
          total_points?: number | null
          total_questions_solved?: number | null
        }
        Relationships: []
      }
      admin_question_review: {
        Row: Pick<Database["public"]["Tables"]["questions"]["Row"],
          "id" | "question" | "question_text" | "question_image_url" | "option_a" | "option_b" | "option_c" | "option_d" |
          "option_a_image_url" | "option_b_image_url" | "option_c_image_url" | "option_d_image_url" |
          "correct_option" | "explanation" | "explanation_image_url" | "subject" | "chapter" | "text_quality" | "is_active">
        Relationships: []
      }
      questions_public: {
        Row: {
          chapter: string | null
          chapter_id: string | null
          created_at: string | null
          difficulty: string | null
          exam: string | null
          exam_relevance: Database["public"]["Enums"]["exam_code"][] | null
          id: string | null
          is_active: boolean | null
          is_pyq: boolean | null
          is_verified: boolean | null
          option_a: string | null
          option_b: string | null
          option_c: string | null
          option_d: string | null
          options: Json | null
          pyq_year: number | null
          question: string | null
          question_image_url: string | null
          question_text: string | null
          question_type: string | null
          subject: string | null
          subject_id: string | null
          topic: string | null
          topic_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          chapter?: string | null
          chapter_id?: string | null
          created_at?: string | null
          difficulty?: string | null
          exam?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          id?: string | null
          is_active?: boolean | null
          is_pyq?: boolean | null
          is_verified?: boolean | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          options?: Json | null
          pyq_year?: number | null
          question?: string | null
          question_image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          subject?: string | null
          subject_id?: string | null
          topic?: string | null
          topic_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          chapter?: string | null
          chapter_id?: string | null
          created_at?: string | null
          difficulty?: string | null
          exam?: string | null
          exam_relevance?: Database["public"]["Enums"]["exam_code"][] | null
          id?: string | null
          is_active?: boolean | null
          is_pyq?: boolean | null
          is_verified?: boolean | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          options?: Json | null
          pyq_year?: number | null
          question?: string | null
          question_image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          subject?: string | null
          subject_id?: string | null
          topic?: string | null
          topic_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "content_health"
            referencedColumns: ["chapter_id"]
          },
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals_safe: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string | null
          referral_code: string | null
          referred_user_id: string | null
          referrer_id: string | null
          reward_granted: boolean | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string | null
          referral_code?: string | null
          referred_user_id?: string | null
          referrer_id?: string | null
          reward_granted?: boolean | null
          status?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string | null
          referral_code?: string | null
          referred_user_id?: string | null
          referrer_id?: string | null
          reward_granted?: boolean | null
          status?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_get_profiles_by_ids: {
        Args: { p_user_ids: string[] }
        Returns: {
          email: string
          full_name: string
          id: string
        }[]
      }
      admin_list_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          educator_approved: boolean
          email: string
          full_name: string
          grade: number
          id: string
          is_premium: boolean
          phone: string
          subscription_end_date: string
          subscription_plan: string
          subscription_status: string
          subscription_tier: string
          target_exam: string
        }[]
      }
      apply_paid_subscription: {
        Args: {
          p_end_date: string
          p_plan_id: string
          p_razorpay_order_id: string
          p_razorpay_payment_id: string
          p_razorpay_signature: string
          p_tier: string
          p_user_id: string
        }
        Returns: undefined
      }
      award_badge: {
        Args: { _badge_id: string; _user_id: string }
        Returns: string
      }
      award_mission_points: {
        Args: { p_block_id: string; p_mission_id: string }
        Returns: Json
      }
      award_xp: {
        Args: { p_amount?: number; p_combo?: number; p_is_correct: boolean }
        Returns: Json
      }
      backfill_text_quality: { Args: { p_limit?: number }; Returns: number }
      bump_mission_block_progress: {
        Args: {
          p_block_id: string
          p_is_correct: boolean
          p_mission_id: string
          p_question_id: string
        }
        Returns: Json
      }
      bump_mission_progress_by_chapter: {
        Args: {
          p_chapter_id: string
          p_is_correct: boolean
          p_question_id: string
        }
        Returns: Json
      }
      cancel_subscription: { Args: Record<PropertyKey, never>; Returns: Json }
      change_user_goal: {
        Args: {
          p_confirm_reset?: boolean
          p_new_goal: string
          p_new_grade: number
          p_new_target_exam: string
          p_user_id: string
        }
        Returns: Json
      }
      check_and_award_badges: {
        Args: { _user_id: string }
        Returns: {
          badge_id: string
          code: string
          name: string
        }[]
      }
      check_and_reset_streak: { Args: { p_user_id: string }; Returns: Json }
      claim_daily_vault: { Args: Record<PropertyKey, never>; Returns: Json }
      classify_question_text: { Args: { p_text: string }; Returns: string }
      classify_questions_batch: {
        Args: { p_batch_size?: number }
        Returns: Json
      }
      cleanup_expired_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      close_league_cycle: { Args: Record<PropertyKey, never>; Returns: Json }
      community_accept_reply: { Args: { p_reply_id: string }; Returns: Json }
      community_get_authors: {
        Args: { p_user_ids: string[] }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      community_toggle_vote: {
        Args: { p_post_id: string; p_reply_id: string }
        Returns: Json
      }
      count_unseen_questions: {
        Args: {
          p_chapter_id?: string
          p_exam?: string
          p_subject?: string
          p_topic_id?: string
          p_user_id: string
        }
        Returns: number
      }
      create_referral: { Args: { p_referral_code: string }; Returns: Json }
      current_cycle_start: { Args: Record<PropertyKey, never>; Returns: string }
      delete_duplicate_questions: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ensure_daily_progress: {
        Args: { p_daily_target?: number; p_user_id: string }
        Returns: Json
      }
      ensure_policy: {
        Args: { p_cmd: string; p_name: string; p_table: string }
        Returns: undefined
      }
      exam_family: { Args: { p_exam: string }; Returns: string[] }
      exam_pool: {
        Args: { p_exam: string; p_subject: string }
        Returns: string[]
      }
      fetch_unseen_questions: {
        Args: {
          p_batch_ids?: string[]
          p_chapter_id?: string
          p_exam?: string
          p_limit?: number
          p_subject?: string
          p_topic_id?: string
          p_topic_name?: string
          p_user_id: string
        }
        Returns: {
          batch_id: string | null
          chapter: string | null
          chapter_id: string | null
          class_level: number | null
          concept_id: string | null
          content_hash: string | null
          correct_answer: string | null
          correct_option: string | null
          correct_options: string[] | null
          created_at: string | null
          difficulty: string | null
          difficulty_jee_mains:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          difficulty_neet:
            | Database["public"]["Enums"]["difficulty_level"]
            | null
          exam: string | null
          exam_relevance: Database["public"]["Enums"]["exam_code"][] | null
          explanation: string | null
          explanation_image_url: string | null
          id: string
          is_active: boolean | null
          is_pyq: boolean | null
          is_verified: boolean | null
          language: string | null
          numerical_answer: number | null
          numerical_tolerance: number | null
          option_a: string | null
          option_a_image_url: string | null
          option_b: string | null
          option_b_image_url: string | null
          option_c: string | null
          option_c_image_url: string | null
          option_d: string | null
          option_d_image_url: string | null
          options: Json | null
          pyq_exam: string | null
          pyq_session: string | null
          pyq_year: number | null
          question: string | null
          question_image_url: string | null
          question_text: string | null
          question_type: string | null
          source: string | null
          source_row_id: string | null
          subject: string | null
          subject_id: string | null
          text_quality: string | null
          topic: string | null
          topic_id: string | null
          updated_at: string | null
          year: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "questions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      finish_battle: { Args: { p_battle_id: string }; Returns: Json }
      fix_chapter_batch_distribution: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      fix_mojibake: { Args: { t: string }; Returns: string }
      fn_expire_batch_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_all_subject_question_counts: {
        Args: {
          p_batch_ids?: string[]
          p_class_level?: number
          p_exam?: string
        }
        Returns: {
          chapter_count: number
          question_count: number
          subject: string
        }[]
      }
      get_chapter_difficulty_distribution: {
        Args: { p_chapter_id: string }
        Returns: {
          count: number
          difficulty: string
        }[]
      }
      get_chapter_question_counts:
        | {
            Args: { p_chapter_ids: string[]; p_exam?: string }
            Returns: {
              chapter_id: string
              count: number
            }[]
          }
        | {
            Args: { p_batch_ids?: string[]; p_exam?: string; p_subject: string }
            Returns: {
              chapter_id: string
              count: number
            }[]
          }
      get_contract_status: { Args: Record<PropertyKey, never>; Returns: Json }
      get_leaderboard_with_stats: {
        Args: { limit_count?: number }
        Returns: {
          accuracy: number
          avatar_url: string
          current_streak: number
          full_name: string
          id: string
          total_points: number
          total_questions: number
        }[]
      }
      get_my_league: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          cycle_end: string
          cycle_start: string
          full_name: string
          is_me: boolean
          league_id: string
          rank: number
          tier: string
          user_id: string
          xp: number
        }[]
      }
      record_learning_attempt: { Args: { p: Json }; Returns: boolean }
      get_my_practice_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_practice_leaderboard: {
        Args: { limit_count?: number; p_period?: string }
        Returns: {
          accuracy: number
          avatar_url: string
          current_streak: number
          full_name: string
          id: string
          is_private: boolean
          leaderboard_rank: number
          total_points: number
          total_questions: number
        }[]
      }
      get_questions_for_remap: {
        Args: { batch_size?: number }
        Returns: {
          chapter_id: string
          id: string
          question_text: string
          subject: string
        }[]
      }
      get_subject_question_counts: {
        Args: { p_batch_ids?: string[]; p_exam?: string }
        Returns: {
          count: number
          subject: string
        }[]
      }
      get_system_health_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_topic_question_counts:
        | {
            Args: { p_chapter_id: string }
            Returns: {
              count: number
              topic_id: string
            }[]
          }
        | {
            Args: {
              p_batch_ids?: string[]
              p_chapter_id: string
              p_exam?: string
            }
            Returns: {
              count: number
              topic_id: string
            }[]
          }
      get_xp_status: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_promo_redemption: {
        Args: { p_promo_id: string }
        Returns: undefined
      }
      is_active_pro_plus: { Args: { p_user_id: string }; Returns: boolean }
      join_current_league: { Args: Record<PropertyKey, never>; Returns: string }
      log_points:
        | {
            Args: {
              p_action_type: string
              p_description?: string
              p_points: number
              p_reference_id?: string
              p_user_id: string
            }
            Returns: string
          }
        | {
            Args: {
              p_action_type: string
              p_description?: string
              p_points: number
              p_reference_id?: string
              p_user_id: string
            }
            Returns: string
          }
      mojibake_byte: { Args: { ch: string }; Returns: number }
      next_damaged_questions: {
        Args: { p_limit?: number }
        Returns: {
          explanation: string
          id: string
          options: Json
          question_text: string
        }[]
      }
      pick_available_chapters: {
        Args: {
          p_exam?: string
          p_limit?: number
          p_min_questions?: number
          p_subject?: string
          p_user_id: string
        }
        Returns: {
          chapter_id: string
          chapter_name: string
          subject: string
          unseen_count: number
        }[]
      }
      redeem_referral: { Args: { _code: string }; Returns: Json }
      repair_mojibake_batch: { Args: { p_limit?: number }; Returns: number }
      repair_streak: { Args: Record<PropertyKey, never>; Returns: Json }
      reset_user_progress: { Args: { p_user_id: string }; Returns: Json }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sign_contract: {
        Args: {
          p_days?: number
          p_target_accuracy: number
          p_target_questions: number
        }
        Returns: Json
      }
      start_battle: {
        Args: {
          p_chapter?: string
          p_difficulty?: string
          p_subject?: string
          p_topic_id?: string
        }
        Returns: Json
      }
      submit_battle_answer: {
        Args: {
          p_battle_id: string
          p_numerical_answer?: number
          p_question_id: string
          p_selected_options?: string[]
        }
        Returns: Json
      }
      sync_daily_progress: {
        Args: {
          p_is_correct: boolean
          p_points_delta: number
          p_user_id: string
        }
        Returns: Json
      }
      tier_shift: { Args: { p_delta: number; p_tier: string }; Returns: string }
      update_daily_accuracy: {
        Args: { p_accuracy: number; p_user_id: string }
        Returns: Json
      }
      update_own_profile: {
        Args: {
          p_avatar_url?: string
          p_city?: string
          p_daily_goal?: number
          p_full_name?: string
          p_grade?: number
          p_phone?: string
          p_smart_goal_enabled?: boolean
          p_state?: string
          p_subjects?: string[]
          p_target_exam?: string
          p_target_exam_date?: string
        }
        Returns: undefined
      }
      update_practice_stats: {
        Args: {
          p_is_correct: boolean
          p_points_delta: number
          p_user_id: string
        }
        Returns: Json
      }
      update_streak_stats: { Args: { p_user_id: string }; Returns: Json }
      upsert_topic_mastery: {
        Args: { p_is_correct: boolean; p_topic_id: string; p_user_id: string }
        Returns: Json
      }
      users_needing_reminder: {
        Args: { p_min_streak?: number }
        Returns: {
          current_streak: number
          daily_xp: number
          full_name: string
          user_id: string
          xp_goal: number
        }[]
      }
      validate_practice_answer: {
        Args: {
          p_numerical_answer?: number
          p_question_id: string
          p_selected_options?: string[]
        }
        Returns: Json
      }
      validate_promo_code: {
        Args: { p_code: string; p_plan_id: string; p_user_id: string }
        Returns: Json
      }
      validate_question_answer:
        | {
            Args: { p_question_id: string; p_selected_option: string }
            Returns: Json
          }
        | {
            Args: {
              p_exam?: Database["public"]["Enums"]["exam_code"]
              p_numerical_answer?: number
              p_question_id: string
              p_selected_options?: string[]
            }
            Returns: Json
          }
    }
    Enums: {
      app_role: "admin" | "super_admin" | "student" | "educator"
      bloom_level_enum:
        | "REMEMBER"
        | "UNDERSTAND"
        | "APPLY"
        | "ANALYZE"
        | "EVALUATE"
        | "CREATE"
      difficulty_level: "EASY" | "MEDIUM" | "HARD"
      exam_code: "JEE_MAINS" | "JEE_ADVANCED" | "NEET" | "FOUNDATION"
      log_level: "info" | "warning" | "error" | "critical"
      question_style_enum:
        | "numerical"
        | "conceptual"
        | "formula_based"
        | "application"
        | "theory"
      question_type_enum:
        | "single_correct"
        | "multi_correct"
        | "numerical_int"
        | "numerical_decimal"
        | "assertion_reason"
        | "matrix_match"
        | "comprehension"
      roadmap_milestone: "learn" | "drill" | "review" | "test"
      roadmap_status: "pending" | "in_progress" | "done"
      staging_status:
        | "pending"
        | "validated"
        | "needs_review"
        | "approved"
        | "rejected"
        | "promoted"
      subject_code: "PHYSICS" | "CHEMISTRY" | "MATHEMATICS" | "BIOLOGY"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "super_admin", "student", "educator"],
      bloom_level_enum: [
        "REMEMBER",
        "UNDERSTAND",
        "APPLY",
        "ANALYZE",
        "EVALUATE",
        "CREATE",
      ],
      difficulty_level: ["EASY", "MEDIUM", "HARD"],
      exam_code: ["JEE_MAINS", "JEE_ADVANCED", "NEET", "FOUNDATION"],
      log_level: ["info", "warning", "error", "critical"],
      question_style_enum: [
        "numerical",
        "conceptual",
        "formula_based",
        "application",
        "theory",
      ],
      question_type_enum: [
        "single_correct",
        "multi_correct",
        "numerical_int",
        "numerical_decimal",
        "assertion_reason",
        "matrix_match",
        "comprehension",
      ],
      roadmap_milestone: ["learn", "drill", "review", "test"],
      roadmap_status: ["pending", "in_progress", "done"],
      staging_status: [
        "pending",
        "validated",
        "needs_review",
        "approved",
        "rejected",
        "promoted",
      ],
      subject_code: ["PHYSICS", "CHEMISTRY", "MATHEMATICS", "BIOLOGY"],
    },
  },
} as const
