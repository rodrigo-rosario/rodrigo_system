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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      access_requests: {
        Row: {
          created_at: string | null
          id: string
          reason: string | null
          requested_at: string | null
          requested_level: string | null
          requested_permission: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          reason?: string | null
          requested_at?: string | null
          requested_level?: string | null
          requested_permission: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          reason?: string | null
          requested_at?: string | null
          requested_level?: string | null
          requested_permission?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      action_campaigns: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          delay_max: number | null
          delay_min: number | null
          id: string
          name: string
          updated_at: string
          value_max: number | null
          value_min: number | null
        }
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          delay_max?: number | null
          delay_min?: number | null
          id?: string
          name: string
          updated_at?: string
          value_max?: number | null
          value_min?: number | null
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          delay_max?: number | null
          delay_min?: number | null
          id?: string
          name?: string
          updated_at?: string
          value_max?: number | null
          value_min?: number | null
        }
        Relationships: []
      }
      action_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          date: string
          id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          date: string
          id?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          date?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      action_schedule: {
        Row: {
          campaign_id: string | null
          created_at: string
          created_by: string | null
          date: string
          id: string
          tag_color: string
          tag_id: string
          tag_label: string
          tag_type: string
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          tag_color: string
          tag_id: string
          tag_label: string
          tag_type: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          tag_color?: string
          tag_id?: string
          tag_label?: string
          tag_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_schedule_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "action_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      banco_importacoes: {
        Row: {
          created_at: string
          data_importacao: string
          id: string
          nome_arquivo: string
          observacao_estorno: string | null
          operador: string
          registros: Json
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_importacao?: string
          id?: string
          nome_arquivo: string
          observacao_estorno?: string | null
          operador: string
          registros?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_importacao?: string
          id?: string
          nome_arquivo?: string
          observacao_estorno?: string | null
          operador?: string
          registros?: Json
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      blocklist_manual: {
        Row: {
          cpf_cnpj_opcional: string | null
          created_at: string
          data_inclusao: string
          id: string
          motivo: string | null
          telefone: string
          updated_at: string
          usuario_id: string | null
        }
        Insert: {
          cpf_cnpj_opcional?: string | null
          created_at?: string
          data_inclusao?: string
          id?: string
          motivo?: string | null
          telefone: string
          updated_at?: string
          usuario_id?: string | null
        }
        Update: {
          cpf_cnpj_opcional?: string | null
          created_at?: string
          data_inclusao?: string
          id?: string
          motivo?: string | null
          telefone?: string
          updated_at?: string
          usuario_id?: string | null
        }
        Relationships: []
      }
      colaboradores_demandas: {
        Row: {
          cargo: string
          created_at: string
          created_by: string | null
          foto_url: string | null
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          cargo: string
          created_at?: string
          created_by?: string | null
          foto_url?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          cargo?: string
          created_at?: string
          created_by?: string | null
          foto_url?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      dados_historicos_detalhados: {
        Row: {
          atraso: number
          blocklist: string
          cliente: string
          contrato: string
          cpf_cnpj: string
          cpf_cnpj_disparo: string
          created_at: string
          data_envio: string
          data_snapshot: string
          id: string
          is_blocked: boolean
          risco_total: number
          risco_total_menos30: number
          score_whatsapp: number
          telefone: string
          valor: number
          valor_atualizado: number
          valor_atualizado_risco_total: number
          valor_menos30: number
          vencimento: string
        }
        Insert: {
          atraso?: number
          blocklist?: string
          cliente: string
          contrato: string
          cpf_cnpj: string
          cpf_cnpj_disparo: string
          created_at?: string
          data_envio: string
          data_snapshot: string
          id?: string
          is_blocked?: boolean
          risco_total?: number
          risco_total_menos30?: number
          score_whatsapp?: number
          telefone: string
          valor?: number
          valor_atualizado?: number
          valor_atualizado_risco_total?: number
          valor_menos30?: number
          vencimento: string
        }
        Update: {
          atraso?: number
          blocklist?: string
          cliente?: string
          contrato?: string
          cpf_cnpj?: string
          cpf_cnpj_disparo?: string
          created_at?: string
          data_envio?: string
          data_snapshot?: string
          id?: string
          is_blocked?: boolean
          risco_total?: number
          risco_total_menos30?: number
          score_whatsapp?: number
          telefone?: string
          valor?: number
          valor_atualizado?: number
          valor_atualizado_risco_total?: number
          valor_menos30?: number
          vencimento?: string
        }
        Relationships: []
      }
      dados_historicos_snapshots: {
        Row: {
          cliques_botoes: Json | null
          created_at: string
          created_by: string | null
          data_snapshot: string
          faixa_1_30_dias: number
          faixa_31_60_dias: number
          faixa_61_90_dias: number
          faixa_mais_90_dias: number
          id: string
          media_atraso: number
          mensagens_entregues: number
          mensagens_enviadas: number
          mensagens_erro: number
          mensagens_lidas: number
          performance_1_30_entregues: number
          performance_1_30_enviadas: number
          performance_31_60_entregues: number
          performance_31_60_enviadas: number
          performance_61_90_entregues: number
          performance_61_90_enviadas: number
          performance_mais_90_entregues: number
          performance_mais_90_enviadas: number
          score_alto: number
          score_baixo: number
          score_medio: number
          total_registros: number
          total_risco: number
          total_valor: number
          updated_at: string
          valor_1000_5000: number
          valor_5000_10000: number
          valor_acima_10000: number
          valor_ate_1000: number
        }
        Insert: {
          cliques_botoes?: Json | null
          created_at?: string
          created_by?: string | null
          data_snapshot: string
          faixa_1_30_dias?: number
          faixa_31_60_dias?: number
          faixa_61_90_dias?: number
          faixa_mais_90_dias?: number
          id?: string
          media_atraso?: number
          mensagens_entregues?: number
          mensagens_enviadas?: number
          mensagens_erro?: number
          mensagens_lidas?: number
          performance_1_30_entregues?: number
          performance_1_30_enviadas?: number
          performance_31_60_entregues?: number
          performance_31_60_enviadas?: number
          performance_61_90_entregues?: number
          performance_61_90_enviadas?: number
          performance_mais_90_entregues?: number
          performance_mais_90_enviadas?: number
          score_alto?: number
          score_baixo?: number
          score_medio?: number
          total_registros?: number
          total_risco?: number
          total_valor?: number
          updated_at?: string
          valor_1000_5000?: number
          valor_5000_10000?: number
          valor_acima_10000?: number
          valor_ate_1000?: number
        }
        Update: {
          cliques_botoes?: Json | null
          created_at?: string
          created_by?: string | null
          data_snapshot?: string
          faixa_1_30_dias?: number
          faixa_31_60_dias?: number
          faixa_61_90_dias?: number
          faixa_mais_90_dias?: number
          id?: string
          media_atraso?: number
          mensagens_entregues?: number
          mensagens_enviadas?: number
          mensagens_erro?: number
          mensagens_lidas?: number
          performance_1_30_entregues?: number
          performance_1_30_enviadas?: number
          performance_31_60_entregues?: number
          performance_31_60_enviadas?: number
          performance_61_90_entregues?: number
          performance_61_90_enviadas?: number
          performance_mais_90_entregues?: number
          performance_mais_90_enviadas?: number
          score_alto?: number
          score_baixo?: number
          score_medio?: number
          total_registros?: number
          total_risco?: number
          total_valor?: number
          updated_at?: string
          valor_1000_5000?: number
          valor_5000_10000?: number
          valor_acima_10000?: number
          valor_ate_1000?: number
        }
        Relationships: []
      }
      dayoff: {
        Row: {
          compensado: boolean | null
          created_at: string
          created_by: string | null
          data_trabalhada: string
          id: string
          nome_feriado: string
          pessoa_id: string
          updated_at: string
        }
        Insert: {
          compensado?: boolean | null
          created_at?: string
          created_by?: string | null
          data_trabalhada: string
          id?: string
          nome_feriado: string
          pessoa_id: string
          updated_at?: string
        }
        Update: {
          compensado?: boolean | null
          created_at?: string
          created_by?: string | null
          data_trabalhada?: string
          id?: string
          nome_feriado?: string
          pessoa_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dayoff_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      demandas_backup: {
        Row: {
          backup_colaborador_id: string
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          demanda_id: string
          id: string
          updated_at: string
        }
        Insert: {
          backup_colaborador_id: string
          created_at?: string
          created_by?: string | null
          data_fim: string
          data_inicio: string
          demanda_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          backup_colaborador_id?: string
          created_at?: string
          created_by?: string | null
          data_fim?: string
          data_inicio?: string
          demanda_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "demandas_backup_backup_colaborador_id_fkey"
            columns: ["backup_colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_demandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_backup_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas_cobranca"
            referencedColumns: ["id"]
          },
        ]
      }
      demandas_cobranca: {
        Row: {
          categoria: string | null
          colaborador_id: string
          created_at: string
          created_by: string | null
          criticidade: string
          descricao: string | null
          frequencia: string
          id: string
          nome: string
          status: string
          ultima_atualizacao: string
          updated_at: string
        }
        Insert: {
          categoria?: string | null
          colaborador_id: string
          created_at?: string
          created_by?: string | null
          criticidade: string
          descricao?: string | null
          frequencia: string
          id?: string
          nome: string
          status?: string
          ultima_atualizacao?: string
          updated_at?: string
        }
        Update: {
          categoria?: string | null
          colaborador_id?: string
          created_at?: string
          created_by?: string | null
          criticidade?: string
          descricao?: string | null
          frequencia?: string
          id?: string
          nome?: string
          status?: string
          ultima_atualizacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "demandas_cobranca_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores_demandas"
            referencedColumns: ["id"]
          },
        ]
      }
      disparos_telefone: {
        Row: {
          cpf_cnpj: string
          created_at: string
          data_hora: string
          evento: string
          id: string
          status_envio: string | null
          telefone: string
          updated_at: string
        }
        Insert: {
          cpf_cnpj: string
          created_at?: string
          data_hora?: string
          evento?: string
          id?: string
          status_envio?: string | null
          telefone: string
          updated_at?: string
        }
        Update: {
          cpf_cnpj?: string
          created_at?: string
          data_hora?: string
          evento?: string
          id?: string
          status_envio?: string | null
          telefone?: string
          updated_at?: string
        }
        Relationships: []
      }
      ferias_historico: {
        Row: {
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          id: string
          observacoes: string | null
          pessoa_id: string
          tipo: string
          total_dias: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data_fim: string
          data_inicio: string
          id?: string
          observacoes?: string | null
          pessoa_id: string
          tipo?: string
          total_dias: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_fim?: string
          data_inicio?: string
          id?: string
          observacoes?: string | null
          pessoa_id?: string
          tipo?: string
          total_dias?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ferias_historico_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      ferias_solicitacoes: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          id: string
          motivo_reprovacao: string | null
          observacoes: string | null
          pessoa_id: string
          status: string
          total_dias: number
          updated_at: string
        }
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          created_by?: string | null
          data_fim: string
          data_inicio: string
          id?: string
          motivo_reprovacao?: string | null
          observacoes?: string | null
          pessoa_id: string
          status?: string
          total_dias: number
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string
          data_inicio?: string
          id?: string
          motivo_reprovacao?: string | null
          observacoes?: string | null
          pessoa_id?: string
          status?: string
          total_dias?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ferias_solicitacoes_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      imported_data_records: {
        Row: {
          atraso: number
          blocklist: string
          cliente: string
          contrato: string
          cpf_cnpj: string
          cpf_cnpj_disparo: string
          created_at: string
          data_envio: string
          id: string
          imported_at: string
          is_blocked: boolean
          link_boleto: string | null
          qtde_contratos: number | null
          risco_total: number
          risco_total_menos30: number
          score_whatsapp: number
          telefone: string
          updated_at: string
          valor: number
          valor_atualizado: number
          valor_atualizado_risco_total: number
          valor_menos30: number
          vencimento: string
        }
        Insert: {
          atraso?: number
          blocklist?: string
          cliente: string
          contrato: string
          cpf_cnpj: string
          cpf_cnpj_disparo: string
          created_at?: string
          data_envio: string
          id?: string
          imported_at?: string
          is_blocked?: boolean
          link_boleto?: string | null
          qtde_contratos?: number | null
          risco_total?: number
          risco_total_menos30?: number
          score_whatsapp?: number
          telefone: string
          updated_at?: string
          valor?: number
          valor_atualizado?: number
          valor_atualizado_risco_total?: number
          valor_menos30?: number
          vencimento: string
        }
        Update: {
          atraso?: number
          blocklist?: string
          cliente?: string
          contrato?: string
          cpf_cnpj?: string
          cpf_cnpj_disparo?: string
          created_at?: string
          data_envio?: string
          id?: string
          imported_at?: string
          is_blocked?: boolean
          link_boleto?: string | null
          qtde_contratos?: number | null
          risco_total?: number
          risco_total_menos30?: number
          score_whatsapp?: number
          telefone?: string
          updated_at?: string
          valor?: number
          valor_atualizado?: number
          valor_atualizado_risco_total?: number
          valor_menos30?: number
          vencimento?: string
        }
        Relationships: []
      }
      lgpd_consents: {
        Row: {
          consent_date: string
          consent_type: string
          consented: boolean
          context: string | null
          created_at: string
          email: string
          id: string
          ip_address: unknown
          name: string | null
          purpose: string
          revoked_date: string | null
          updated_at: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          consent_date?: string
          consent_type: string
          consented?: boolean
          context?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address?: unknown
          name?: string | null
          purpose: string
          revoked_date?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          consent_date?: string
          consent_type?: string
          consented?: boolean
          context?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: unknown
          name?: string | null
          purpose?: string
          revoked_date?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      lgpd_logs: {
        Row: {
          action_type: string
          created_at: string
          created_by: string | null
          data_subject_cpf: string | null
          data_subject_email: string | null
          description: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          record_id: string | null
          table_affected: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string
          created_by?: string | null
          data_subject_cpf?: string | null
          data_subject_email?: string | null
          description: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_affected?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          created_by?: string | null
          data_subject_cpf?: string | null
          data_subject_email?: string | null
          description?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_affected?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      lgpd_requests: {
        Row: {
          created_at: string
          description: string | null
          expires_at: string | null
          id: string
          justification: string | null
          processed_at: string | null
          processed_by: string | null
          request_type: string
          requested_data: Json | null
          requester_cpf: string | null
          requester_email: string
          requester_name: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          justification?: string | null
          processed_at?: string | null
          processed_by?: string | null
          request_type: string
          requested_data?: Json | null
          requester_cpf?: string | null
          requester_email: string
          requester_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          justification?: string | null
          processed_at?: string | null
          processed_by?: string | null
          request_type?: string
          requested_data?: Json | null
          requester_cpf?: string | null
          requester_email?: string
          requester_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      maiores_valores_consolidado: {
        Row: {
          created_at: string
          created_by: string | null
          data_referencia: string
          descricao: string
          faixa_1_7: number | null
          faixa_15_21: number | null
          faixa_22_30: number | null
          faixa_8_14: number | null
          id: string
          observacoes: string | null
          percentual_total: number | null
          quantidade_clientes: number | null
          total_geral: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data_referencia: string
          descricao: string
          faixa_1_7?: number | null
          faixa_15_21?: number | null
          faixa_22_30?: number | null
          faixa_8_14?: number | null
          id?: string
          observacoes?: string | null
          percentual_total?: number | null
          quantidade_clientes?: number | null
          total_geral?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_referencia?: string
          descricao?: string
          faixa_1_7?: number | null
          faixa_15_21?: number | null
          faixa_22_30?: number | null
          faixa_8_14?: number | null
          id?: string
          observacoes?: string | null
          percentual_total?: number | null
          quantidade_clientes?: number | null
          total_geral?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      maiores_valores_data: {
        Row: {
          cliente: string
          cpf_cnpj: string
          created_at: string
          data_importacao: string
          id: string
          imported_by: string | null
          nota_fiscal: string
          parcela: string | null
          risco_total: number | null
          tipo_base: string
          updated_at: string
          valor: number
          vencimento: string
        }
        Insert: {
          cliente: string
          cpf_cnpj: string
          created_at?: string
          data_importacao?: string
          id?: string
          imported_by?: string | null
          nota_fiscal: string
          parcela?: string | null
          risco_total?: number | null
          tipo_base: string
          updated_at?: string
          valor: number
          vencimento: string
        }
        Update: {
          cliente?: string
          cpf_cnpj?: string
          created_at?: string
          data_importacao?: string
          id?: string
          imported_by?: string | null
          nota_fiscal?: string
          parcela?: string | null
          risco_total?: number | null
          tipo_base?: string
          updated_at?: string
          valor?: number
          vencimento?: string
        }
        Relationships: []
      }
      maiores_valores_historico: {
        Row: {
          author_avatar: string | null
          author_id: string | null
          author_name: string | null
          cliente: string
          cpf_cnpj: string
          created_at: string
          created_by: string | null
          data_inclusao: string
          dias_atraso: number
          faixa_atraso: string
          id: string
          observacoes: string | null
          parecer: string | null
          updated_at: string
          valor_total: number
        }
        Insert: {
          author_avatar?: string | null
          author_id?: string | null
          author_name?: string | null
          cliente: string
          cpf_cnpj: string
          created_at?: string
          created_by?: string | null
          data_inclusao: string
          dias_atraso: number
          faixa_atraso: string
          id?: string
          observacoes?: string | null
          parecer?: string | null
          updated_at?: string
          valor_total: number
        }
        Update: {
          author_avatar?: string | null
          author_id?: string | null
          author_name?: string | null
          cliente?: string
          cpf_cnpj?: string
          created_at?: string
          created_by?: string | null
          data_inclusao?: string
          dias_atraso?: number
          faixa_atraso?: string
          id?: string
          observacoes?: string | null
          parecer?: string | null
          updated_at?: string
          valor_total?: number
        }
        Relationships: []
      }
      manual_indicators: {
        Row: {
          button_clicks: string[] | null
          created_at: string
          date: string
          days_late: number
          id: string
          messages_delivered: number
          messages_error: number
          messages_read: number
          messages_sent: number
          messages_sent_dispatches: number | null
          source: string | null
          updated_at: string
        }
        Insert: {
          button_clicks?: string[] | null
          created_at?: string
          date: string
          days_late: number
          id?: string
          messages_delivered?: number
          messages_error?: number
          messages_read?: number
          messages_sent?: number
          messages_sent_dispatches?: number | null
          source?: string | null
          updated_at?: string
        }
        Update: {
          button_clicks?: string[] | null
          created_at?: string
          date?: string
          days_late?: number
          id?: string
          messages_delivered?: number
          messages_error?: number
          messages_read?: number
          messages_sent?: number
          messages_sent_dispatches?: number | null
          source?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      material_apoio: {
        Row: {
          conteudo_texto: string | null
          conteudo_url: string | null
          created_at: string
          created_by: string | null
          demanda_id: string
          id: string
          observacoes: string | null
          tipo: string
          titulo: string | null
          updated_at: string
        }
        Insert: {
          conteudo_texto?: string | null
          conteudo_url?: string | null
          created_at?: string
          created_by?: string | null
          demanda_id: string
          id?: string
          observacoes?: string | null
          tipo: string
          titulo?: string | null
          updated_at?: string
        }
        Update: {
          conteudo_texto?: string | null
          conteudo_url?: string | null
          created_at?: string
          created_by?: string | null
          demanda_id?: string
          id?: string
          observacoes?: string | null
          tipo?: string
          titulo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_apoio_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas_cobranca"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens_historicas_detalhadas: {
        Row: {
          atraso: number
          cliente: string
          contrato: string
          cpf_cnpj_disparo: string
          created_at: string
          data_envio: string
          data_snapshot: string
          id: string
          message_id: string
          score_whatsapp: number
          status: string
          status_entrega: string | null
          telefone: string
          valor_atualizado: number
        }
        Insert: {
          atraso?: number
          cliente: string
          contrato: string
          cpf_cnpj_disparo: string
          created_at?: string
          data_envio: string
          data_snapshot: string
          id?: string
          message_id: string
          score_whatsapp?: number
          status?: string
          status_entrega?: string | null
          telefone: string
          valor_atualizado?: number
        }
        Update: {
          atraso?: number
          cliente?: string
          contrato?: string
          cpf_cnpj_disparo?: string
          created_at?: string
          data_envio?: string
          data_snapshot?: string
          id?: string
          message_id?: string
          score_whatsapp?: number
          status?: string
          status_entrega?: string | null
          telefone?: string
          valor_atualizado?: number
        }
        Relationships: []
      }
      message_templates: {
        Row: {
          botoes: Json | null
          created_at: string
          created_by: string | null
          dias_atraso_maximo: number
          dias_atraso_minimo: number
          id: string
          imagem_url: string | null
          link_url: string | null
          mensagem: string
          nome: string
          possui_imagem: boolean
          updated_at: string
        }
        Insert: {
          botoes?: Json | null
          created_at?: string
          created_by?: string | null
          dias_atraso_maximo?: number
          dias_atraso_minimo?: number
          id?: string
          imagem_url?: string | null
          link_url?: string | null
          mensagem: string
          nome: string
          possui_imagem?: boolean
          updated_at?: string
        }
        Update: {
          botoes?: Json | null
          created_at?: string
          created_by?: string | null
          dias_atraso_maximo?: number
          dias_atraso_minimo?: number
          id?: string
          imagem_url?: string | null
          link_url?: string | null
          mensagem?: string
          nome?: string
          possui_imagem?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      messages_sent_records: {
        Row: {
          atraso: number
          cliente: string
          contrato: string
          cpf_cnpj_disparo: string
          created_at: string
          data_envio: string
          id: string
          message_id: string
          score_whatsapp: number
          status: string
          status_entrega: string | null
          telefone: string
          updated_at: string
          valor_atualizado: number
        }
        Insert: {
          atraso?: number
          cliente: string
          contrato: string
          cpf_cnpj_disparo: string
          created_at?: string
          data_envio: string
          id?: string
          message_id: string
          score_whatsapp?: number
          status?: string
          status_entrega?: string | null
          telefone: string
          updated_at?: string
          valor_atualizado?: number
        }
        Update: {
          atraso?: number
          cliente?: string
          contrato?: string
          cpf_cnpj_disparo?: string
          created_at?: string
          data_envio?: string
          id?: string
          message_id?: string
          score_whatsapp?: number
          status?: string
          status_entrega?: string | null
          telefone?: string
          updated_at?: string
          valor_atualizado?: number
        }
        Relationships: []
      }
      pessoas: {
        Row: {
          cargo: string | null
          created_at: string
          created_by: string | null
          data_inicio_cayena: string | null
          data_nascimento: string | null
          email_1: string | null
          email_2: string | null
          emergencia_1_nome: string | null
          emergencia_1_parentesco: string | null
          emergencia_1_telefone: string | null
          emergencia_2_nome: string | null
          emergencia_2_parentesco: string | null
          emergencia_2_telefone: string | null
          emergencia_3_nome: string | null
          emergencia_3_parentesco: string | null
          emergencia_3_telefone: string | null
          endereco_bairro: string | null
          endereco_cep: string | null
          endereco_cidade: string | null
          endereco_complemento: string | null
          endereco_completo: string | null
          endereco_estado: string | null
          endereco_numero: string | null
          endereco_pais: string | null
          endereco_rua: string | null
          foto_url: string | null
          id: string
          nome_completo: string
          numero_calcado: string | null
          preferencias_presentes: string[] | null
          saldo_ferias: number | null
          tamanho_parte_baixo: string | null
          tamanho_parte_cima: string | null
          telefone_1: string | null
          telefone_2: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          cargo?: string | null
          created_at?: string
          created_by?: string | null
          data_inicio_cayena?: string | null
          data_nascimento?: string | null
          email_1?: string | null
          email_2?: string | null
          emergencia_1_nome?: string | null
          emergencia_1_parentesco?: string | null
          emergencia_1_telefone?: string | null
          emergencia_2_nome?: string | null
          emergencia_2_parentesco?: string | null
          emergencia_2_telefone?: string | null
          emergencia_3_nome?: string | null
          emergencia_3_parentesco?: string | null
          emergencia_3_telefone?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_completo?: string | null
          endereco_estado?: string | null
          endereco_numero?: string | null
          endereco_pais?: string | null
          endereco_rua?: string | null
          foto_url?: string | null
          id?: string
          nome_completo: string
          numero_calcado?: string | null
          preferencias_presentes?: string[] | null
          saldo_ferias?: number | null
          tamanho_parte_baixo?: string | null
          tamanho_parte_cima?: string | null
          telefone_1?: string | null
          telefone_2?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cargo?: string | null
          created_at?: string
          created_by?: string | null
          data_inicio_cayena?: string | null
          data_nascimento?: string | null
          email_1?: string | null
          email_2?: string | null
          emergencia_1_nome?: string | null
          emergencia_1_parentesco?: string | null
          emergencia_1_telefone?: string | null
          emergencia_2_nome?: string | null
          emergencia_2_parentesco?: string | null
          emergencia_2_telefone?: string | null
          emergencia_3_nome?: string | null
          emergencia_3_parentesco?: string | null
          emergencia_3_telefone?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_completo?: string | null
          endereco_estado?: string | null
          endereco_numero?: string | null
          endereco_pais?: string | null
          endereco_rua?: string | null
          foto_url?: string | null
          id?: string
          nome_completo?: string
          numero_calcado?: string | null
          preferencias_presentes?: string[] | null
          saldo_ferias?: number | null
          tamanho_parte_baixo?: string | null
          tamanho_parte_cima?: string | null
          telefone_1?: string | null
          telefone_2?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          rejection_reason: string | null
          updated_at: string
          user_id: string
          user_status: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          rejection_reason?: string | null
          updated_at?: string
          user_id: string
          user_status?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          rejection_reason?: string | null
          updated_at?: string
          user_id?: string
          user_status?: string | null
        }
        Relationships: []
      }
      projetos_gestao: {
        Row: {
          ano: string
          areas_externas: string | null
          created_at: string
          created_by: string | null
          descricao: string
          id: string
          mes: string
          nome: string
          pessoas: Json
          prazo: string
          status: string
          updated_at: string
        }
        Insert: {
          ano: string
          areas_externas?: string | null
          created_at?: string
          created_by?: string | null
          descricao: string
          id?: string
          mes: string
          nome: string
          pessoas?: Json
          prazo: string
          status: string
          updated_at?: string
        }
        Update: {
          ano?: string
          areas_externas?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string
          id?: string
          mes?: string
          nome?: string
          pessoas?: Json
          prazo?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      registros_envio_arquivos: {
        Row: {
          arquivo_url: string
          created_at: string
          created_by: string | null
          data_importacao: string
          id: string
          nome_arquivo: string
          status: string
          total_registros: number
          updated_at: string
        }
        Insert: {
          arquivo_url: string
          created_at?: string
          created_by?: string | null
          data_importacao: string
          id?: string
          nome_arquivo: string
          status?: string
          total_registros?: number
          updated_at?: string
        }
        Update: {
          arquivo_url?: string
          created_at?: string
          created_by?: string | null
          data_importacao?: string
          id?: string
          nome_arquivo?: string
          status?: string
          total_registros?: number
          updated_at?: string
        }
        Relationships: []
      }
      saved_strategies: {
        Row: {
          apenas_com_whatsapp: boolean | null
          atraso_maximo: string | null
          atraso_minimo: string | null
          created_at: string
          filter_values: Json | null
          id: string
          name: string
          selected_filters: string[]
          updated_at: string
          valor_maximo: string | null
          valor_minimo: string | null
        }
        Insert: {
          apenas_com_whatsapp?: boolean | null
          atraso_maximo?: string | null
          atraso_minimo?: string | null
          created_at?: string
          filter_values?: Json | null
          id?: string
          name: string
          selected_filters?: string[]
          updated_at?: string
          valor_maximo?: string | null
          valor_minimo?: string | null
        }
        Update: {
          apenas_com_whatsapp?: boolean | null
          atraso_maximo?: string | null
          atraso_minimo?: string | null
          created_at?: string
          filter_values?: Json | null
          id?: string
          name?: string
          selected_filters?: string[]
          updated_at?: string
          valor_maximo?: string | null
          valor_minimo?: string | null
        }
        Relationships: []
      }
      solicitacoes_campanhas: {
        Row: {
          arquivo_url: string
          created_at: string
          criado_por: string
          data_envio_campanha: string | null
          email_usuario: string
          faixa_atraso: string
          foto_usuario: string | null
          id: string
          motivo_envio: string | null
          motivo_status: string | null
          nome_campanha: string
          nome_usuario: string
          observacoes: string | null
          status: string
          updated_at: string
          valor: number
        }
        Insert: {
          arquivo_url: string
          created_at?: string
          criado_por: string
          data_envio_campanha?: string | null
          email_usuario: string
          faixa_atraso: string
          foto_usuario?: string | null
          id?: string
          motivo_envio?: string | null
          motivo_status?: string | null
          nome_campanha: string
          nome_usuario: string
          observacoes?: string | null
          status?: string
          updated_at?: string
          valor: number
        }
        Update: {
          arquivo_url?: string
          created_at?: string
          criado_por?: string
          data_envio_campanha?: string | null
          email_usuario?: string
          faixa_atraso?: string
          foto_usuario?: string | null
          id?: string
          motivo_envio?: string | null
          motivo_status?: string | null
          nome_campanha?: string
          nome_usuario?: string
          observacoes?: string | null
          status?: string
          updated_at?: string
          valor?: number
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          action: string
          created_at: string
          description: string | null
          details: Json | null
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          description?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          description?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      telefones_substituidos: {
        Row: {
          autorizado: number | null
          cpf_cnpj: string
          created_at: string
          data_troca: string
          id: string
          observacao: string | null
          retorno_ura: string | null
          status: string | null
          telefone_original: string
          telefone_substituido: string
          tipo: string | null
          updated_at: string
          usuario_id: string | null
          whatsapp: number | null
        }
        Insert: {
          autorizado?: number | null
          cpf_cnpj: string
          created_at?: string
          data_troca?: string
          id?: string
          observacao?: string | null
          retorno_ura?: string | null
          status?: string | null
          telefone_original: string
          telefone_substituido: string
          tipo?: string | null
          updated_at?: string
          usuario_id?: string | null
          whatsapp?: number | null
        }
        Update: {
          autorizado?: number | null
          cpf_cnpj?: string
          created_at?: string
          data_troca?: string
          id?: string
          observacao?: string | null
          retorno_ura?: string | null
          status?: string | null
          telefone_original?: string
          telefone_substituido?: string
          tipo?: string | null
          updated_at?: string
          usuario_id?: string | null
          whatsapp?: number | null
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          created_at: string
          granted_at: string
          granted_by: string | null
          id: string
          permission: Database["public"]["Enums"]["system_permission"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          granted_at?: string
          granted_by?: string | null
          id?: string
          permission: Database["public"]["Enums"]["system_permission"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_at?: string
          granted_by?: string | null
          id?: string
          permission?: Database["public"]["Enums"]["system_permission"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
          user_level: Database["public"]["Enums"]["user_level"] | null
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
          user_level?: Database["public"]["Enums"]["user_level"] | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
          user_level?: Database["public"]["Enums"]["user_level"] | null
        }
        Relationships: []
      }
    }
    Views: {
      test_data_visibility: {
        Row: {
          table_name: string | null
          total_records: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_delete_user: { Args: { target_user_id: string }; Returns: boolean }
      admin_reset_user_password: {
        Args: { new_password: string; target_user_id: string }
        Returns: boolean
      }
      approve_user: {
        Args: { _level?: string; _user_id: string }
        Returns: boolean
      }
      assign_master_to_paulo: { Args: never; Returns: undefined }
      calcular_idade: { Args: { data_nascimento: string }; Returns: number }
      can_access_module: {
        Args: { _module: string; _user_id?: string }
        Returns: boolean
      }
      can_access_settings: { Args: { _user_id?: string }; Returns: boolean }
      can_approve_ferias: { Args: never; Returns: boolean }
      can_approve_users: { Args: { _user_id?: string }; Returns: boolean }
      can_edit_others_data: { Args: { _user_id?: string }; Returns: boolean }
      can_import_data: { Args: { _user_id?: string }; Returns: boolean }
      can_manage_ferias: { Args: never; Returns: boolean }
      can_write_data: {
        Args: { _action: string; _user_id?: string }
        Returns: boolean
      }
      current_user_has_permission: {
        Args: { _permission: Database["public"]["Enums"]["system_permission"] }
        Returns: boolean
      }
      current_user_has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      current_user_is_cayena: { Args: never; Returns: boolean }
      current_user_is_master: { Args: never; Returns: boolean }
      ensure_first_user_is_master: { Args: never; Returns: undefined }
      get_all_users_with_roles: {
        Args: never
        Returns: {
          avatar_url: string
          created_at: string
          email: string
          full_name: string
          roles: string[]
          user_id: string
        }[]
      }
      get_client_stats_by_cpf: {
        Args: { cpf_search: string }
        Returns: {
          cliente: string
          cpf_cnpj: string
          primeiro_disparo: string
          telefones_disparos: Json
          total_disparos: number
          ultimo_disparo: string
        }[]
      }
      get_disparos_stats_by_cpf: {
        Args: { cpf_search: string }
        Returns: {
          cpf_cnpj: string
          primeiro_disparo: string
          telefones_disparos: Json
          total_disparos: number
          ultimo_disparo: string
        }[]
      }
      get_pending_users: {
        Args: never
        Returns: {
          avatar_url: string
          created_at: string
          email: string
          full_name: string
          user_id: string
          user_status: string
        }[]
      }
      get_system_logs: {
        Args: {
          _action_filter?: string
          _date_from?: string
          _date_to?: string
          _limit?: number
          _offset?: number
          _user_filter?: string
        }
        Returns: {
          action: string
          created_at: string
          description: string
          details: Json
          id: string
          user_email: string
          user_id: string
          user_name: string
        }[]
      }
      get_user_level: {
        Args: { _user_id?: string }
        Returns: Database["public"]["Enums"]["user_level"]
      }
      get_user_stats: {
        Args: never
        Returns: {
          admin_count: number
          manager_count: number
          master_count: number
          total_users: number
          user_count: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_cayena_email: { Args: { email_address: string }; Returns: boolean }
      is_user_approved: { Args: { _user_id?: string }; Returns: boolean }
      log_lgpd_action: {
        Args: {
          _action_type?: string
          _data_subject_cpf?: string
          _data_subject_email: string
          _description?: string
          _metadata?: Json
          _new_values?: Json
          _old_values?: Json
          _record_id?: string
          _table_affected?: string
        }
        Returns: string
      }
      log_system_action: {
        Args: { _action: string; _description?: string; _details?: Json }
        Returns: string
      }
      normalize_client_name: { Args: { input_text: string }; Returns: string }
      registrar_disparo: {
        Args: { p_cpf_cnpj: string; p_evento?: string; p_telefone: string }
        Returns: string
      }
      reject_user: {
        Args: { _reason: string; _user_id: string }
        Returns: boolean
      }
      request_access: {
        Args: { _level?: string; _permission: string; _reason?: string }
        Returns: string
      }
      salvar_snapshot_historico: {
        Args: { data_ref?: string }
        Returns: string
      }
      user_has_permission: {
        Args: {
          _permission: Database["public"]["Enums"]["system_permission"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "manager" | "user" | "master" | "cayena_user"
      system_permission:
        | "import_data"
        | "import_manual_data"
        | "hygiene"
        | "delete_strategies"
        | "delete_templates"
        | "update_date"
        | "clear_data"
        | "maiores_valores_gestao"
        | "maiores_valores_acesso"
        | "view_gestao_pessoas"
      user_level:
        | "super_admin"
        | "admin"
        | "level_1"
        | "level_2"
        | "level_3"
        | "external"
        | "user"
        | "guest"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "manager", "user", "master", "cayena_user"],
      system_permission: [
        "import_data",
        "import_manual_data",
        "hygiene",
        "delete_strategies",
        "delete_templates",
        "update_date",
        "clear_data",
        "maiores_valores_gestao",
        "maiores_valores_acesso",
        "view_gestao_pessoas",
      ],
      user_level: [
        "super_admin",
        "admin",
        "level_1",
        "level_2",
        "level_3",
        "external",
        "user",
        "guest",
      ],
    },
  },
} as const
