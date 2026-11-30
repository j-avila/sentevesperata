/**
 * Tipos do banco, escritos à mão a partir de supabase/schema.sql (a fonte da verdade).
 * Se o schema mudar, atualize este arquivo junto.
 *
 * Os tipos de Insert/Update seguem as permissões por coluna do schema: o TypeScript
 * impede enviar colunas protegidas (pontos, is_admin, status, reportado_por...).
 */

export type Json = string | number | boolean | null | { [chave: string]: Json | undefined } | Json[]

export type PerfilUsuario = 'surdo' | 'cego' | 'cadeirante_idoso' | 'turista'
export type TipoAlerta = 'chuva' | 'seguranca' | 'pausa' | 'encerramento' | 'geral'
export type CategoriaObstaculo =
  | 'mesa_calcada'
  | 'buraco'
  | 'degrau'
  | 'sem_rampa'
  | 'rua_lotada'
  | 'outro'
export type StatusObstaculo = 'pendente' | 'confirmado' | 'removido'
export type TipoValidacao = 'confirma' | 'removido'

type SemInsert = { [_ in never]: never }

export type Database = {
  public: {
    Tables: {
      perfis: {
        Row: {
          id: string
          nome: string
          perfil: PerfilUsuario
          is_admin: boolean
          pontos: number
          preferencias: Json
          criado_em: string
        }
        // Criado pelo trigger on_auth_user_created no cadastro (options.data = { nome, perfil })
        Insert: SemInsert
        // Permissão de coluna: SOMENTE nome, perfil e preferencias
        Update: {
          nome?: string
          perfil?: PerfilUsuario
          preferencias?: Json
        }
        Relationships: []
      }
      interpretes: {
        Row: { id: number; nome: string; video_url: string; ordem: number }
        Insert: SemInsert
        Update: SemInsert
        Relationships: []
      }
      musicas: {
        Row: {
          id: number
          ordem: number
          titulo: string
          autor: string | null
          banda: string | null
          horario: string | null
        }
        Insert: SemInsert
        Update: SemInsert
        Relationships: []
      }
      estado_evento: {
        Row: {
          id: number
          interprete_ativo_id: number | null
          turno_iniciado_em: string
          duracao_turno_min: number
          musica_atual_id: number | null
          atualizado_em: string
        }
        Insert: SemInsert
        // Só admin (RLS). O revezamento usa a RPC revezar_interprete().
        Update: {
          interprete_ativo_id?: number | null
          turno_iniciado_em?: string
          duracao_turno_min?: number
          musica_atual_id?: number | null
          atualizado_em?: string
        }
        Relationships: [
          {
            foreignKeyName: 'estado_evento_interprete_ativo_id_fkey'
            columns: ['interprete_ativo_id']
            isOneToOne: false
            referencedRelation: 'interpretes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'estado_evento_musica_atual_id_fkey'
            columns: ['musica_atual_id']
            isOneToOne: false
            referencedRelation: 'musicas'
            referencedColumns: ['id']
          },
        ]
      }
      alertas: {
        Row: {
          id: number
          tipo: TipoAlerta
          titulo: string
          mensagem: string
          ativo: boolean
          criado_por: string | null
          criado_em: string
        }
        // Só admin (RLS)
        Insert: {
          tipo: TipoAlerta
          titulo: string
          mensagem: string
          ativo?: boolean
        }
        Update: {
          ativo?: boolean
          titulo?: string
          mensagem?: string
        }
        Relationships: [
          {
            foreignKeyName: 'alertas_criado_por_fkey'
            columns: ['criado_por']
            isOneToOne: false
            referencedRelation: 'perfis'
            referencedColumns: ['id']
          },
        ]
      }
      obstaculos: {
        Row: {
          id: number
          categoria: CategoriaObstaculo
          descricao: string | null
          foto_path: string | null
          lat: number
          lng: number
          aresta_id: string | null
          reportado_por: string
          status: StatusObstaculo
          confirmacoes: number
          remocoes: number
          semente: boolean
          criado_em: string
        }
        // Permissão de coluna: SOMENTE categoria, descricao, foto_path, lat, lng, aresta_id
        Insert: {
          categoria: CategoriaObstaculo
          descricao?: string | null
          foto_path?: string | null
          lat: number
          lng: number
          aresta_id?: string | null
        }
        // Só admin (RLS)
        Update: {
          status?: StatusObstaculo
          descricao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'obstaculos_reportado_por_fkey'
            columns: ['reportado_por']
            isOneToOne: false
            referencedRelation: 'perfis'
            referencedColumns: ['id']
          },
        ]
      }
      validacoes: {
        Row: {
          obstaculo_id: number
          usuario_id: string
          tipo: TipoValidacao
          criado_em: string
        }
        // Enviar SOMENTE obstaculo_id e tipo (usuario_id tem default auth.uid())
        Insert: {
          obstaculo_id: number
          tipo: TipoValidacao
        }
        Update: SemInsert
        Relationships: [
          {
            foreignKeyName: 'validacoes_obstaculo_id_fkey'
            columns: ['obstaculo_id']
            isOneToOne: false
            referencedRelation: 'obstaculos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'validacoes_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'perfis'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      ranking: {
        Args: { limite?: number }
        Returns: { nome: string; pontos: number }[]
      }
      revezar_interprete: {
        Args: Record<string, never>
        Returns: undefined
      }
      resetar_demo: {
        Args: Record<string, never>
        Returns: undefined
      }
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type TabelasPublicas = Database['public']['Tables']

/** Linha de uma tabela: Linha<'obstaculos'> */
export type Linha<T extends keyof TabelasPublicas> = TabelasPublicas[T]['Row']
/** Dados aceitos no insert: NovaLinha<'obstaculos'> */
export type NovaLinha<T extends keyof TabelasPublicas> = TabelasPublicas[T]['Insert']
/** Dados aceitos no update: AlteracaoLinha<'perfis'> */
export type AlteracaoLinha<T extends keyof TabelasPublicas> = TabelasPublicas[T]['Update']

export type Perfil = Linha<'perfis'>
