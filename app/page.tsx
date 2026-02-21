'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  VscGitPullRequest,
  VscRepo,
  VscBook,
  VscCheck,
  VscChevronDown,
  VscChevronRight,
  VscEdit,
  VscHistory,
  VscRocket,
  VscSettingsGear,
  VscGithub,
  VscSearch,
  VscClose,
  VscArrowLeft,
  VscLoading,
  VscFile,
  VscSymbolNamespace,
} from 'react-icons/vsc'
import { SiNotion } from 'react-icons/si'
import { FiExternalLink } from 'react-icons/fi'

// ============================================================
// THEME
// ============================================================
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '231 18% 14%',
  '--foreground': '60 30% 96%',
  '--card': '232 16% 18%',
  '--card-foreground': '60 30% 96%',
  '--popover': '232 16% 22%',
  '--primary': '265 89% 72%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '232 16% 24%',
  '--secondary-foreground': '60 30% 96%',
  '--accent': '135 94% 60%',
  '--accent-foreground': '231 18% 10%',
  '--destructive': '0 100% 62%',
  '--muted': '232 16% 28%',
  '--muted-foreground': '228 10% 62%',
  '--border': '232 16% 28%',
  '--input': '232 16% 32%',
  '--ring': '265 89% 72%',
  '--radius': '0.875rem',
  '--sidebar-background': '231 18% 12%',
  '--sidebar-foreground': '60 30% 96%',
  '--sidebar-border': '232 16% 22%',
  '--sidebar-primary': '265 89% 72%',
  '--sidebar-accent': '232 16% 20%',
  '--chart-1': '265 89% 72%',
  '--chart-2': '135 94% 60%',
  '--chart-3': '191 97% 70%',
  '--chart-4': '326 100% 68%',
  '--chart-5': '31 100% 65%',
}

// ============================================================
// CONSTANTS
// ============================================================
const ORCHESTRATOR_ID = '6999032b5d48e92ad9e3aaa8'
const NOTION_PUBLISHER_ID = '6999033b53c66045a08fa2e0'

const AGENTS = [
  { id: '6999032b5d48e92ad9e3aaa8', name: 'Documentation Orchestrator', role: 'Manager' },
  { id: '6999030b8cfc4d116987bbeb', name: 'Code Analysis Agent', role: 'Sub-Agent' },
  { id: '6999030c5d48e92ad9e3aaa4', name: 'Doc Pattern Agent', role: 'Sub-Agent' },
  { id: '6999031a53c66045a08fa2de', name: 'Doc Writer Agent', role: 'Sub-Agent' },
  { id: '6999033b53c66045a08fa2e0', name: 'Notion Publisher Agent', role: 'Independent' },
]

const REPOS = [
  { name: 'acme/frontend', language: 'TypeScript' },
  { name: 'acme/backend', language: 'Python' },
  { name: 'acme/api-gateway', language: 'Go' },
  { name: 'acme/mobile-app', language: 'Kotlin' },
  { name: 'acme/infra', language: 'Terraform' },
]

const DOC_TYPES = [
  { key: 'api_documentation', label: 'API Docs' },
  { key: 'changelog', label: 'Changelog' },
  { key: 'release_notes', label: 'Release Notes' },
  { key: 'setup_guide', label: 'Setup Guide' },
  { key: 'architecture_notes', label: 'Architecture Notes' },
]

type HistoryStatus = 'draft' | 'published' | 'outdated'

interface HistoryEntry {
  id: string
  repo: string
  date: string
  docTypes: string[]
  status: HistoryStatus
}

interface GenerationResult {
  status?: string
  documentation_draft?: string
  api_documentation?: string
  changelog?: string
  release_notes?: string
  setup_guide?: string
  architecture_notes?: string
  code_analysis_summary?: string
  pattern_analysis_summary?: string
  generation_metadata?: string
}

interface PublishResult {
  status?: string
  published_pages?: string
  notion_links?: string
  version_number?: string
  timestamp?: string
  sections_published?: string
}

const INITIAL_HISTORY: HistoryEntry[] = [
  { id: '1', repo: 'acme/frontend', date: '2026-02-20T14:30:00Z', docTypes: ['API Docs', 'Changelog'], status: 'published' },
  { id: '2', repo: 'acme/backend', date: '2026-02-19T09:15:00Z', docTypes: ['Release Notes', 'Setup Guide', 'Architecture Notes'], status: 'published' },
  { id: '3', repo: 'acme/api-gateway', date: '2026-02-18T16:45:00Z', docTypes: ['API Docs', 'Changelog', 'Release Notes'], status: 'outdated' },
]

const SAMPLE_GENERATION: GenerationResult = {
  status: 'success',
  documentation_draft: 'Complete unified documentation for release 2.1.0 covering user management endpoints, authentication updates, and database layer refactoring.',
  api_documentation: '## API Reference\n\n### POST /api/v2/users\nCreate a new user account.\n\n**Request Body:**\n```json\n{\n  "name": "string",\n  "email": "string",\n  "role": "admin | user"\n}\n```\n\n**Response:** `201 Created`\n```json\n{\n  "id": "uuid",\n  "name": "string",\n  "email": "string",\n  "created_at": "ISO8601"\n}\n```\n\n### GET /api/v2/users/:id\nRetrieve a user by ID.\n\n**Parameters:**\n- `id` (path) - User UUID\n\n**Response:** `200 OK`\n\n### DELETE /api/v2/users/:id\nDelete a user account.\n\n**Response:** `204 No Content`',
  changelog: '## [2.1.0] - 2026-02-21\n### Added\n- User management endpoints (POST, GET, DELETE /api/v2/users)\n- Role-based access control for user operations\n- Database migration for users table\n\n### Changed\n- Authentication middleware now supports JWT refresh tokens\n- Updated rate limiting configuration\n\n### Fixed\n- Token expiry edge case in auth flow\n- Connection pool exhaustion under high load',
  release_notes: '## Release 2.1.0\n\nThis release introduces **user management capabilities** to the platform.\n\n### Highlights\n- **New User API**: Full CRUD operations for user accounts\n- **Enhanced Auth**: JWT refresh token support\n- **Performance**: Database connection pooling improvements\n\n### Migration Notes\nRun `npm run migrate` before deploying. The migration adds the `users` table and associated indexes.',
  setup_guide: '## Setup Guide\n\n### Prerequisites\n- Node.js 18+\n- PostgreSQL 15+\n- Redis 7+\n\n### Installation\n1. Clone the repository\n2. Run `npm install`\n3. Copy `.env.example` to `.env` and fill in values\n4. Run `npm run migrate`\n5. Start with `npm run dev`\n\n### Environment Variables\n- `DATABASE_URL` - PostgreSQL connection string\n- `REDIS_URL` - Redis connection string\n- `JWT_SECRET` - Secret key for JWT signing\n- `JWT_REFRESH_SECRET` - Secret key for refresh tokens',
  architecture_notes: '## Architecture\n\n### UserService Module\nThe new UserService follows the repository pattern:\n- **Controller** handles HTTP layer and validation\n- **Service** contains business logic\n- **Repository** manages database operations\n\n### Database Changes\n- Added `users` table with UUID primary key\n- Added `user_roles` junction table\n- Indexes on `email` (unique) and `created_at`\n\n### Authentication Flow\n1. Client sends credentials to `/api/v1/auth/login`\n2. Server issues access token (15min) + refresh token (7d)\n3. Client uses refresh token to obtain new access tokens',
  code_analysis_summary: 'Analyzed 15 commits across 3 PRs, detected 3 new endpoints and 1 architectural change',
  pattern_analysis_summary: 'Extracted patterns from 4 existing documentation pages, identified H1-H3 hierarchy and imperative tone',
  generation_metadata: 'Generated at 2026-02-21T10:30:00Z, 5 sections, matched 4 style patterns',
}

const SAMPLE_PUBLISH: PublishResult = {
  status: 'success',
  published_pages: 'API Reference v2.1, Changelog, Release Notes 2.1.0, Setup Guide, Architecture Overview',
  notion_links: 'https://notion.so/api-reference-v21-abc123, https://notion.so/changelog-def456, https://notion.so/release-notes-210-ghi789, https://notion.so/setup-guide-jkl012, https://notion.so/architecture-mno345',
  version_number: '2.1.0',
  timestamp: '2026-02-21T10:35:00Z',
  sections_published: 'API Documentation, Changelog, Release Notes, Setup Guide, Architecture Notes',
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (line.startsWith('```'))
          return (
            <div key={i} className="font-mono text-xs px-3 py-1 rounded bg-secondary/50 text-muted-foreground">
              {line.slice(3)}
            </div>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-muted-foreground">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) {
    const codeParts = text.split(/`(.*?)`/g)
    if (codeParts.length === 1) return text
    return codeParts.map((part, i) =>
      i % 2 === 1 ? (
        <code key={i} className="font-mono text-xs px-1.5 py-0.5 rounded bg-secondary text-[hsl(191,97%,70%)]">
          {part}
        </code>
      ) : (
        part
      )
    )
  }
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      <span key={i}>{formatInline(part) as any}</span>
    )
  )
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return dateStr
  }
}

function safeParseResult(raw: any): any {
  if (!raw) return {}
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return { text: raw }
    }
  }
  return raw
}

// ============================================================
// STATUS PILL COMPONENT
// ============================================================
function StatusPill({ status }: { status: HistoryStatus }) {
  const styles: Record<HistoryStatus, string> = {
    draft: 'bg-[hsl(50,100%,55%)] text-[hsl(231,18%,10%)]',
    published: 'bg-[hsl(135,94%,60%)] text-[hsl(231,18%,10%)]',
    outdated: 'bg-[hsl(31,100%,65%)] text-[hsl(231,18%,10%)]',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status] ?? styles.draft}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

// ============================================================
// DOC TYPE BADGE TOGGLE
// ============================================================
function DocTypeBadge({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${active ? 'bg-[hsl(265,89%,72%)] text-white border-[hsl(265,89%,72%)] shadow-[0_0_12px_hsl(265,89%,72%,0.4)]' : 'bg-transparent text-muted-foreground border-border hover:border-[hsl(265,89%,72%,0.5)] hover:text-foreground'}`}
    >
      {active && <VscCheck className="w-3 h-3" />}
      {label}
    </button>
  )
}

// ============================================================
// SECTION CARD (Review Screen)
// ============================================================
function SectionCard({
  sectionKey,
  title,
  content,
  included,
  onToggleInclude,
  editedContent,
  onEditContent,
}: {
  sectionKey: string
  title: string
  content: string
  included: boolean
  onToggleInclude: () => void
  editedContent?: string
  onEditContent: (val: string) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const [editing, setEditing] = useState(false)
  const displayContent = editedContent ?? content

  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {expanded ? <VscChevronDown className="w-4 h-4" /> : <VscChevronRight className="w-4 h-4" />}
          </button>
          <h3 className="font-semibold text-sm text-foreground">{title}</h3>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (editing) setEditing(false)
              else setEditing(true)
            }}
            className={`p-1.5 rounded-md transition-colors ${editing ? 'bg-[hsl(265,89%,72%)] text-white' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
          >
            <VscEdit className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{included ? 'Included' : 'Excluded'}</span>
            <Switch checked={included} onCheckedChange={onToggleInclude} />
          </div>
        </div>
      </div>
      {expanded && (
        <CardContent className="p-5">
          {editing ? (
            <Textarea
              className="w-full min-h-[200px] bg-secondary border-border text-foreground font-mono text-xs resize-y"
              value={displayContent}
              onChange={(e) => onEditContent(e.target.value)}
            />
          ) : (
            <div className="prose-sm max-w-none">
              {renderMarkdown(displayContent)}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

// ============================================================
// LOADING SKELETON
// ============================================================
function GenerationSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-6 h-6 rounded-full bg-[hsl(265,89%,72%)] animate-spin flex items-center justify-center">
          <VscLoading className="w-4 h-4 text-white" />
        </div>
        <span className="text-foreground font-medium">Generating documentation...</span>
      </div>
      {[1, 2, 3].map((n) => (
        <Card key={n} className="bg-card border-border">
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-5 w-1/3 bg-muted" />
            <Skeleton className="h-3 w-full bg-muted" />
            <Skeleton className="h-3 w-5/6 bg-muted" />
            <Skeleton className="h-3 w-4/6 bg-muted" />
            <Skeleton className="h-3 w-3/4 bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ============================================================
// SIDEBAR
// ============================================================
function AppSidebar({
  currentScreen,
  onNavigate,
  selectedRepo,
  onSelectRepo,
  repoFilter,
  onRepoFilterChange,
}: {
  currentScreen: string
  onNavigate: (screen: 'dashboard') => void
  selectedRepo: string
  onSelectRepo: (repo: string) => void
  repoFilter: string
  onRepoFilterChange: (val: string) => void
}) {
  const filteredRepos = REPOS.filter((r) =>
    r.name.toLowerCase().includes(repoFilter.toLowerCase())
  )

  return (
    <div className="w-64 h-screen flex flex-col bg-[hsl(231,18%,12%)] border-r border-[hsl(232,16%,22%)] shrink-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-[hsl(232,16%,22%)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[hsl(265,89%,72%)] flex items-center justify-center shadow-[0_0_16px_hsl(265,89%,72%,0.35)]">
            <VscBook className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground font-mono">DocSync</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-3 py-3 space-y-1">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentScreen === 'dashboard' ? 'bg-[hsl(232,16%,20%)] text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)]'}`}
        >
          <VscSymbolNamespace className="w-4 h-4" />
          Dashboard
        </button>
        <button
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)] transition-colors"
        >
          <VscHistory className="w-4 h-4" />
          History
        </button>
        <button
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)] transition-colors"
        >
          <VscSettingsGear className="w-4 h-4" />
          Settings
        </button>
      </div>

      <Separator className="bg-[hsl(232,16%,22%)]" />

      {/* Repos */}
      <div className="px-3 py-3 flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Repositories</span>
        </div>
        <div className="relative mb-2">
          <VscSearch className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={repoFilter}
            onChange={(e) => onRepoFilterChange(e.target.value)}
            placeholder="Filter repos..."
            className="h-8 pl-8 text-xs bg-[hsl(232,16%,20%)] border-[hsl(232,16%,28%)] text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-0.5">
            {filteredRepos.map((repo) => (
              <button
                key={repo.name}
                onClick={() => onSelectRepo(repo.name)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${selectedRepo === repo.name ? 'bg-[hsl(265,89%,72%,0.15)] text-[hsl(265,89%,72%)] border border-[hsl(265,89%,72%,0.3)]' : 'text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)]'}`}
              >
                <VscRepo className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{repo.name}</span>
                <span className="ml-auto text-[10px] opacity-60">{repo.language}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator className="bg-[hsl(232,16%,22%)]" />

      {/* Connections */}
      <div className="px-4 py-3 space-y-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Connections</span>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-[hsl(135,94%,60%)] shadow-[0_0_6px_hsl(135,94%,60%,0.5)]" />
          <VscGithub className="w-3.5 h-3.5" />
          GitHub
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-[hsl(135,94%,60%)] shadow-[0_0_6px_hsl(135,94%,60%,0.5)]" />
          <SiNotion className="w-3.5 h-3.5" />
          Notion
        </div>
      </div>
    </div>
  )
}

// ============================================================
// DASHBOARD SCREEN
// ============================================================
function DashboardScreen({
  selectedRepo,
  onSelectRepo,
  scopeInput,
  onScopeInput,
  notionPageId,
  onNotionPageId,
  selectedDocTypes,
  onToggleDocType,
  isGenerating,
  onGenerate,
  generationHistory,
  onViewHistory,
  error,
  showSample,
  onToggleSample,
  activeAgentId,
}: {
  selectedRepo: string
  onSelectRepo: (v: string) => void
  scopeInput: string
  onScopeInput: (v: string) => void
  notionPageId: string
  onNotionPageId: (v: string) => void
  selectedDocTypes: Record<string, boolean>
  onToggleDocType: (key: string) => void
  isGenerating: boolean
  onGenerate: () => void
  generationHistory: HistoryEntry[]
  onViewHistory: (entry: HistoryEntry) => void
  error: string | null
  showSample: boolean
  onToggleSample: () => void
  activeAgentId: string | null
}) {
  const [repoDropdownOpen, setRepoDropdownOpen] = useState(false)
  const [repoSearch, setRepoSearch] = useState('')
  const filteredDropdownRepos = REPOS.filter((r) =>
    r.name.toLowerCase().includes(repoSearch.toLowerCase())
  )
  const hasSelectedTypes = Object.values(selectedDocTypes).some(Boolean)

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight font-mono">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Generate and manage technical documentation from your codebase</p>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
            <Switch id="sample-toggle" checked={showSample} onCheckedChange={onToggleSample} />
          </div>
        </div>

        {/* Generation Form */}
        <Card className="bg-card border-border shadow-[0_4px_24px_hsl(265,89%,72%,0.08)] mb-8">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <VscRocket className="w-4 h-4 text-[hsl(265,89%,72%)]" />
              Generate Documentation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Repo Selector */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-medium">Repository</Label>
              <div className="relative">
                <button
                  onClick={() => setRepoDropdownOpen(!repoDropdownOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-secondary border border-border text-sm text-foreground hover:border-[hsl(265,89%,72%,0.5)] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <VscRepo className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedRepo || 'Select a repository...'}</span>
                  </div>
                  <VscChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${repoDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {repoDropdownOpen && (
                  <div className="absolute z-50 top-full mt-1 w-full rounded-lg border border-border bg-[hsl(232,16%,22%)] shadow-xl overflow-hidden">
                    <div className="p-2 border-b border-border">
                      <div className="relative">
                        <VscSearch className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          value={repoSearch}
                          onChange={(e) => setRepoSearch(e.target.value)}
                          placeholder="Search repos..."
                          className="h-8 pl-8 text-xs bg-secondary border-border text-foreground"
                          autoFocus
                        />
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto py-1">
                      {filteredDropdownRepos.map((repo) => (
                        <button
                          key={repo.name}
                          onClick={() => {
                            onSelectRepo(repo.name)
                            setRepoDropdownOpen(false)
                            setRepoSearch('')
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-secondary transition-colors ${selectedRepo === repo.name ? 'text-[hsl(265,89%,72%)]' : 'text-foreground'}`}
                        >
                          <div className="flex items-center gap-2">
                            <VscRepo className="w-3.5 h-3.5" />
                            {repo.name}
                          </div>
                          <span className="text-xs text-muted-foreground">{repo.language}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Scope Input */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-medium">Scope</Label>
              <Input
                value={scopeInput}
                onChange={(e) => onScopeInput(e.target.value)}
                placeholder="PR #42, main, v2.1.0"
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
              <p className="text-[11px] text-muted-foreground">Enter a PR number, branch name, or release tag to analyze</p>
            </div>

            {/* Notion Page ID */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                <SiNotion className="w-3.5 h-3.5" />
                Notion Page ID
              </Label>
              <Input
                value={notionPageId}
                onChange={(e) => onNotionPageId(e.target.value)}
                placeholder="Enter Notion page ID for existing docs"
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
              <p className="text-[11px] text-muted-foreground">Used to match existing documentation patterns and styles</p>
            </div>

            {/* Doc Type Toggles */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-medium">Documentation Types</Label>
              <div className="flex flex-wrap gap-2">
                {DOC_TYPES.map((dt) => (
                  <DocTypeBadge
                    key={dt.key}
                    label={dt.label}
                    active={!!selectedDocTypes[dt.key]}
                    onClick={() => onToggleDocType(dt.key)}
                  />
                ))}
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-[hsl(0,100%,62%,0.1)] border border-[hsl(0,100%,62%,0.3)]">
                <VscClose className="w-4 h-4 text-[hsl(0,100%,62%)] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-[hsl(0,100%,62%)] font-medium">Generation failed</p>
                  <p className="text-xs text-muted-foreground mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Generate Button */}
            <Button
              onClick={onGenerate}
              disabled={isGenerating || !selectedRepo || !hasSelectedTypes}
              className="w-full h-11 bg-[hsl(265,89%,72%)] hover:bg-[hsl(265,89%,65%)] text-white font-semibold shadow-[0_0_20px_hsl(265,89%,72%,0.3)] disabled:opacity-50 disabled:shadow-none transition-all"
            >
              {isGenerating ? (
                <>
                  <VscLoading className="w-4 h-4 animate-spin mr-2" />
                  Generating Documentation...
                </>
              ) : (
                <>
                  <VscRocket className="w-4 h-4 mr-2" />
                  Generate Documentation
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generation Loading State */}
        {isGenerating && <GenerationSkeleton />}

        {/* History Table */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <VscHistory className="w-4 h-4 text-muted-foreground" />
              Generation History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Repository</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Date</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Doc Types</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(generationHistory) && generationHistory.length > 0 ? (
                    generationHistory.map((entry) => (
                      <tr key={entry.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2 text-sm text-foreground">
                            <VscRepo className="w-3.5 h-3.5 text-muted-foreground" />
                            {entry.repo}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm text-muted-foreground">
                          {formatDate(entry.date)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(entry.docTypes) && entry.docTypes.map((dt) => (
                              <Badge key={dt} variant="secondary" className="text-[10px] bg-secondary text-muted-foreground border-0 px-1.5 py-0">
                                {dt}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <StatusPill status={entry.status} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onViewHistory(entry)}
                            className="text-xs text-[hsl(265,89%,72%)] hover:text-[hsl(265,89%,80%)] hover:bg-[hsl(265,89%,72%,0.1)]"
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-sm text-muted-foreground">
                        No generation history yet. Generate your first documentation above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Agent Status */}
        <Card className="bg-card border-border mt-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Agent Network</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${activeAgentId === agent.id ? 'bg-[hsl(265,89%,72%,0.15)] border border-[hsl(265,89%,72%,0.4)]' : 'bg-secondary/30'}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(135,94%,60%)] shadow-[0_0_6px_hsl(135,94%,60%,0.5)] animate-pulse' : 'bg-muted-foreground/40'}`} />
                  <span className={`truncate ${activeAgentId === agent.id ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{agent.name}</span>
                  <Badge variant="outline" className="ml-auto text-[9px] border-border text-muted-foreground shrink-0 px-1 py-0">
                    {agent.role}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============================================================
// REVIEW SCREEN
// ============================================================
function ReviewScreen({
  generationResult,
  sectionToggles,
  onToggleSection,
  editingSections,
  onEditSection,
  isPublishing,
  onPublish,
  onBack,
  error,
  selectedRepo,
  publishTargetPageId,
  onPublishTargetPageId,
  activeAgentId,
}: {
  generationResult: GenerationResult | null
  sectionToggles: Record<string, boolean>
  onToggleSection: (key: string) => void
  editingSections: Record<string, string>
  onEditSection: (key: string, val: string) => void
  isPublishing: boolean
  onPublish: () => void
  onBack: () => void
  error: string | null
  selectedRepo: string
  publishTargetPageId: string
  onPublishTargetPageId: (val: string) => void
  activeAgentId: string | null
}) {
  const data = generationResult ?? {}
  const selectedCount = Object.values(sectionToggles).filter(Boolean).length
  const totalCount = DOC_TYPES.length

  const sectionMap: Record<string, { title: string; icon: React.ReactNode }> = {
    api_documentation: { title: 'API Reference', icon: <VscSymbolNamespace className="w-4 h-4" /> },
    changelog: { title: 'Changelog', icon: <VscGitPullRequest className="w-4 h-4" /> },
    release_notes: { title: 'Release Notes', icon: <VscFile className="w-4 h-4" /> },
    setup_guide: { title: 'Setup Guide', icon: <VscBook className="w-4 h-4" /> },
    architecture_notes: { title: 'Architecture Notes', icon: <VscSettingsGear className="w-4 h-4" /> },
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-8 py-8 pb-28">
        {/* Back button + header */}
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <VscArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight font-mono mb-2">Review Documentation</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <VscRepo className="w-3.5 h-3.5" />
              {selectedRepo}
            </div>
            {data?.generation_metadata && (
              <div className="flex items-center gap-1.5">
                <VscHistory className="w-3.5 h-3.5" />
                {data.generation_metadata}
              </div>
            )}
          </div>
        </div>

        {/* Analysis Summaries */}
        {(data?.code_analysis_summary || data?.pattern_analysis_summary) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {data?.code_analysis_summary && (
              <Card className="bg-[hsl(191,97%,70%,0.05)] border-[hsl(191,97%,70%,0.2)]">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <VscGithub className="w-4 h-4 text-[hsl(191,97%,70%)]" />
                    <span className="text-xs font-semibold text-[hsl(191,97%,70%)]">Code Analysis</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{data.code_analysis_summary}</p>
                </CardContent>
              </Card>
            )}
            {data?.pattern_analysis_summary && (
              <Card className="bg-[hsl(326,100%,68%,0.05)] border-[hsl(326,100%,68%,0.2)]">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <SiNotion className="w-4 h-4 text-[hsl(326,100%,68%)]" />
                    <span className="text-xs font-semibold text-[hsl(326,100%,68%)]">Pattern Analysis</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{data.pattern_analysis_summary}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Documentation Draft Summary */}
        {data?.documentation_draft && (
          <Card className="bg-card border-border mb-6">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <VscBook className="w-4 h-4 text-[hsl(265,89%,72%)]" />
                <span className="text-sm font-semibold text-foreground">Documentation Summary</span>
              </div>
              <p className="text-sm text-muted-foreground">{data.documentation_draft}</p>
            </CardContent>
          </Card>
        )}

        {/* Section Cards */}
        <div className="space-y-4">
          {DOC_TYPES.map((dt) => {
            const content = (data as Record<string, any>)?.[dt.key]
            if (!content && typeof content !== 'string') return null
            return (
              <SectionCard
                key={dt.key}
                sectionKey={dt.key}
                title={sectionMap[dt.key]?.title ?? dt.label}
                content={String(content ?? '')}
                included={!!sectionToggles[dt.key]}
                onToggleInclude={() => onToggleSection(dt.key)}
                editedContent={editingSections[dt.key]}
                onEditContent={(val) => onEditSection(dt.key, val)}
              />
            )
          })}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-[hsl(0,100%,62%,0.1)] border border-[hsl(0,100%,62%,0.3)] mt-6">
            <VscClose className="w-4 h-4 text-[hsl(0,100%,62%)] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-[hsl(0,100%,62%)] font-medium">Publishing failed</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Agent Status (compact) */}
        {activeAgentId && (
          <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-[hsl(135,94%,60%)] animate-pulse" />
            Active: {AGENTS.find((a) => a.id === activeAgentId)?.name ?? 'Agent'}
          </div>
        )}
      </div>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-0 left-64 right-0 bg-[hsl(232,16%,18%)] border-t border-border px-8 py-4 flex items-center justify-between z-40">
        <span className="text-sm text-muted-foreground">
          {selectedCount} of {totalCount} sections selected
        </span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <SiNotion className="w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={publishTargetPageId}
              onChange={(e) => onPublishTargetPageId(e.target.value)}
              placeholder="Notion parent page ID"
              className="w-64 h-9 text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <Button
            onClick={onPublish}
            disabled={isPublishing || selectedCount === 0}
            className="h-9 bg-[hsl(265,89%,72%)] hover:bg-[hsl(265,89%,65%)] text-white font-semibold shadow-[0_0_20px_hsl(265,89%,72%,0.3)] disabled:opacity-50 disabled:shadow-none"
          >
            {isPublishing ? (
              <>
                <VscLoading className="w-4 h-4 animate-spin mr-2" />
                Publishing...
              </>
            ) : (
              <>
                <SiNotion className="w-4 h-4 mr-2" />
                Publish to Notion
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// CONFIRMATION SCREEN
// ============================================================
function ConfirmationScreen({
  publishResult,
  onGoToDashboard,
}: {
  publishResult: PublishResult | null
  onGoToDashboard: () => void
}) {
  const data = publishResult ?? {}
  const notionLinksRaw = data?.notion_links ?? ''
  const notionLinks = notionLinksRaw
    ? notionLinksRaw.split(',').map((l) => l.trim()).filter(Boolean)
    : []
  const publishedPagesRaw = data?.published_pages ?? ''
  const publishedPages = publishedPagesRaw
    ? publishedPagesRaw.split(',').map((p) => p.trim()).filter(Boolean)
    : []
  const sectionsRaw = data?.sections_published ?? ''
  const sections = sectionsRaw
    ? sectionsRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="bg-card border-border shadow-[0_8px_48px_hsl(265,89%,72%,0.12)] max-w-lg w-full">
        <CardContent className="p-8 text-center">
          {/* Animated Check */}
          <div className="w-16 h-16 rounded-full bg-[hsl(135,94%,60%,0.15)] border-2 border-[hsl(135,94%,60%)] flex items-center justify-center mx-auto mb-6 shadow-[0_0_32px_hsl(135,94%,60%,0.25)]">
            <VscCheck className="w-8 h-8 text-[hsl(135,94%,60%)]" />
          </div>

          <h2 className="text-xl font-bold text-foreground mb-2 font-mono">Documentation Published Successfully</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Your documentation has been published to Notion and is ready for your team.
          </p>

          {/* Version & Timestamp */}
          <div className="flex items-center justify-center gap-3 mb-6">
            {data?.version_number && (
              <Badge className="bg-[hsl(265,89%,72%,0.15)] text-[hsl(265,89%,72%)] border-[hsl(265,89%,72%,0.3)]">
                v{data.version_number}
              </Badge>
            )}
            {data?.timestamp && (
              <span className="text-xs text-muted-foreground">{formatDate(data.timestamp)}</span>
            )}
          </div>

          {/* Published Pages List */}
          {publishedPages.length > 0 && (
            <div className="text-left mb-6">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Published Pages</h3>
              <div className="space-y-2">
                {publishedPages.map((page, i) => {
                  const link = notionLinks[i]
                  return (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/50">
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <VscFile className="w-3.5 h-3.5 text-muted-foreground" />
                        {page}
                      </div>
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-[hsl(265,89%,72%)] hover:text-[hsl(265,89%,80%)] transition-colors"
                        >
                          Open
                          <FiExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Sections Published */}
          {sections.length > 0 && (
            <div className="flex flex-wrap gap-1.5 justify-center mb-6">
              {sections.map((s, i) => (
                <Badge key={i} variant="secondary" className="text-[10px] bg-secondary text-muted-foreground border-0">
                  {s}
                </Badge>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={onGoToDashboard}
              className="w-full h-11 bg-[hsl(265,89%,72%)] hover:bg-[hsl(265,89%,65%)] text-white font-semibold shadow-[0_0_20px_hsl(265,89%,72%,0.3)]"
            >
              <VscRocket className="w-4 h-4 mr-2" />
              Generate More
            </Button>
            <button
              onClick={onGoToDashboard}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================
export default function Page() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'review' | 'confirmation'>('dashboard')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null)
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [publishError, setPublishError] = useState<string | null>(null)

  // Form state
  const [selectedRepo, setSelectedRepo] = useState('')
  const [scopeInput, setScopeInput] = useState('')
  const [notionPageId, setNotionPageId] = useState('')
  const [publishTargetPageId, setPublishTargetPageId] = useState('')
  const [selectedDocTypes, setSelectedDocTypes] = useState<Record<string, boolean>>({
    api_documentation: true,
    changelog: true,
    release_notes: true,
    setup_guide: false,
    architecture_notes: false,
  })
  const [sectionToggles, setSectionToggles] = useState<Record<string, boolean>>({
    api_documentation: true,
    changelog: true,
    release_notes: true,
    setup_guide: true,
    architecture_notes: true,
  })
  const [editingSections, setEditingSections] = useState<Record<string, string>>({})

  // History & UI
  const [generationHistory, setGenerationHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY)
  const [showSample, setShowSample] = useState(false)
  const [repoFilter, setRepoFilter] = useState('')

  // Sample data toggle
  const handleToggleSample = useCallback(() => {
    setShowSample((prev) => {
      const next = !prev
      if (next) {
        setSelectedRepo('acme/frontend')
        setScopeInput('PR #42')
        setNotionPageId('abc123-notion-page')
        setSelectedDocTypes({
          api_documentation: true,
          changelog: true,
          release_notes: true,
          setup_guide: true,
          architecture_notes: true,
        })
      } else {
        setSelectedRepo('')
        setScopeInput('')
        setNotionPageId('')
        setSelectedDocTypes({
          api_documentation: true,
          changelog: true,
          release_notes: true,
          setup_guide: false,
          architecture_notes: false,
        })
      }
      return next
    })
  }, [])

  // Toggle doc types
  const handleToggleDocType = useCallback((key: string) => {
    setSelectedDocTypes((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  // Toggle section includes
  const handleToggleSection = useCallback((key: string) => {
    setSectionToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  // Edit section content
  const handleEditSection = useCallback((key: string, val: string) => {
    setEditingSections((prev) => ({ ...prev, [key]: val }))
  }, [])

  // GENERATE DOCUMENTATION
  const handleGenerate = useCallback(async () => {
    setIsGenerating(true)
    setError(null)
    setActiveAgentId(ORCHESTRATOR_ID)

    // If sample mode, use sample data
    if (showSample) {
      await new Promise((r) => setTimeout(r, 1500))
      setGenerationResult(SAMPLE_GENERATION)
      const now = new Date().toISOString()
      setGenerationHistory((prev) => [
        {
          id: now,
          repo: selectedRepo,
          date: now,
          docTypes: Object.entries(selectedDocTypes)
            .filter(([_, v]) => v)
            .map(([k]) => DOC_TYPES.find((dt) => dt.key === k)?.label ?? k),
          status: 'draft' as const,
        },
        ...prev,
      ])
      setSectionToggles({
        api_documentation: true,
        changelog: true,
        release_notes: true,
        setup_guide: true,
        architecture_notes: true,
      })
      setEditingSections({})
      setCurrentScreen('review')
      setIsGenerating(false)
      setActiveAgentId(null)
      return
    }

    try {
      const typesRequested = Object.entries(selectedDocTypes)
        .filter(([_, v]) => v)
        .map(([k]) => k)
        .join(', ')

      const message = `Generate documentation for repository: ${selectedRepo}. Scope: ${scopeInput || 'latest changes'}. Notion page for pattern analysis: ${notionPageId || 'none provided'}. Documentation types requested: ${typesRequested}.`

      const result = await callAIAgent(message, ORCHESTRATOR_ID)

      if (result.success) {
        const rawResult = safeParseResult(result?.response?.result)
        setGenerationResult(rawResult)
        const now = new Date().toISOString()
        setGenerationHistory((prev) => [
          {
            id: now,
            repo: selectedRepo,
            date: now,
            docTypes: Object.entries(selectedDocTypes)
              .filter(([_, v]) => v)
              .map(([k]) => DOC_TYPES.find((dt) => dt.key === k)?.label ?? k),
            status: 'draft' as const,
          },
          ...prev,
        ])
        // Initialize section toggles based on what was returned
        const newToggles: Record<string, boolean> = {}
        DOC_TYPES.forEach((dt) => {
          newToggles[dt.key] = !!(rawResult as Record<string, any>)?.[dt.key]
        })
        setSectionToggles(newToggles)
        setEditingSections({})
        setCurrentScreen('review')
      } else {
        setError(result?.error ?? result?.response?.message ?? 'An unexpected error occurred. Please try again.')
      }
    } catch (err: any) {
      setError(err?.message ?? 'Network error. Please check your connection and try again.')
    }

    setIsGenerating(false)
    setActiveAgentId(null)
  }, [selectedRepo, scopeInput, notionPageId, selectedDocTypes, showSample])

  // PUBLISH TO NOTION
  const handlePublish = useCallback(async () => {
    setIsPublishing(true)
    setPublishError(null)
    setActiveAgentId(NOTION_PUBLISHER_ID)

    // If sample mode, use sample data
    if (showSample) {
      await new Promise((r) => setTimeout(r, 1500))
      setPublishResult(SAMPLE_PUBLISH)
      setGenerationHistory((prev) =>
        prev.map((h, i) => (i === 0 ? { ...h, status: 'published' as const } : h))
      )
      setCurrentScreen('confirmation')
      setIsPublishing(false)
      setActiveAgentId(null)
      return
    }

    try {
      const sectionsToPublish = Object.entries(sectionToggles)
        .filter(([_, enabled]) => enabled)
        .map(([key]) => key)

      const gr = generationResult as Record<string, any> | null

      const message = `Publish the following documentation to Notion. Target Notion parent page: ${publishTargetPageId || 'default workspace'}. Sections to publish: ${sectionsToPublish.join(', ')}.
API Documentation: ${editingSections.api_documentation || gr?.api_documentation || 'N/A'}
Changelog: ${editingSections.changelog || gr?.changelog || 'N/A'}
Release Notes: ${editingSections.release_notes || gr?.release_notes || 'N/A'}
Setup Guide: ${editingSections.setup_guide || gr?.setup_guide || 'N/A'}
Architecture Notes: ${editingSections.architecture_notes || gr?.architecture_notes || 'N/A'}`

      const result = await callAIAgent(message, NOTION_PUBLISHER_ID)

      if (result.success) {
        const rawResult = safeParseResult(result?.response?.result)
        setPublishResult(rawResult)
        setGenerationHistory((prev) =>
          prev.map((h, i) => (i === 0 ? { ...h, status: 'published' as const } : h))
        )
        setCurrentScreen('confirmation')
      } else {
        setPublishError(result?.error ?? result?.response?.message ?? 'Publishing failed. Please try again.')
      }
    } catch (err: any) {
      setPublishError(err?.message ?? 'Network error. Please check your connection and try again.')
    }

    setIsPublishing(false)
    setActiveAgentId(null)
  }, [sectionToggles, editingSections, generationResult, publishTargetPageId, showSample])

  // View history entry (loads sample data for review)
  const handleViewHistory = useCallback((entry: HistoryEntry) => {
    setSelectedRepo(entry.repo)
    setGenerationResult(SAMPLE_GENERATION)
    setSectionToggles({
      api_documentation: true,
      changelog: true,
      release_notes: true,
      setup_guide: true,
      architecture_notes: true,
    })
    setEditingSections({})
    setCurrentScreen('review')
  }, [])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans flex">
        {/* Sidebar */}
        <AppSidebar
          currentScreen={currentScreen}
          onNavigate={(s) => {
            setCurrentScreen(s)
            setError(null)
            setPublishError(null)
          }}
          selectedRepo={selectedRepo}
          onSelectRepo={setSelectedRepo}
          repoFilter={repoFilter}
          onRepoFilterChange={setRepoFilter}
        />

        {/* Main Content */}
        {currentScreen === 'dashboard' && (
          <DashboardScreen
            selectedRepo={selectedRepo}
            onSelectRepo={setSelectedRepo}
            scopeInput={scopeInput}
            onScopeInput={setScopeInput}
            notionPageId={notionPageId}
            onNotionPageId={setNotionPageId}
            selectedDocTypes={selectedDocTypes}
            onToggleDocType={handleToggleDocType}
            isGenerating={isGenerating}
            onGenerate={handleGenerate}
            generationHistory={generationHistory}
            onViewHistory={handleViewHistory}
            error={error}
            showSample={showSample}
            onToggleSample={handleToggleSample}
            activeAgentId={activeAgentId}
          />
        )}

        {currentScreen === 'review' && (
          <ReviewScreen
            generationResult={generationResult}
            sectionToggles={sectionToggles}
            onToggleSection={handleToggleSection}
            editingSections={editingSections}
            onEditSection={handleEditSection}
            isPublishing={isPublishing}
            onPublish={handlePublish}
            onBack={() => {
              setCurrentScreen('dashboard')
              setPublishError(null)
            }}
            error={publishError}
            selectedRepo={selectedRepo}
            publishTargetPageId={publishTargetPageId}
            onPublishTargetPageId={setPublishTargetPageId}
            activeAgentId={activeAgentId}
          />
        )}

        {currentScreen === 'confirmation' && (
          <ConfirmationScreen
            publishResult={publishResult}
            onGoToDashboard={() => {
              setCurrentScreen('dashboard')
              setGenerationResult(null)
              setPublishResult(null)
              setError(null)
              setPublishError(null)
            }}
          />
        )}
      </div>
    </ErrorBoundary>
  )
}
