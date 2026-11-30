import { beforeAll, afterAll, afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TextEncoder, TextDecoder } from 'util'

// Polyfills for Node.js globals in JSDOM
global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder as any

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}))

// Mock NextAuth
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: null,
    status: 'unauthenticated',
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

// Mock Prisma Client
vi.mock('@/lib/db', () => ({
  prisma: {
    user: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    resume: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    portfolio: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    aiGeneration: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    $transaction: vi.fn((cb) => cb(vi.mocked({}))),
  },
}))

// Mock Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'Mocked AI response' }],
        usage: { input_tokens: 100, output_tokens: 50 },
      }),
      stream: vi.fn().mockResolvedValue({
        [Symbol.asyncIterator]: async function* () {
          yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Mocked ' } }
          yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'streamed ' } }
          yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'response' } }
        },
      }),
    },
  })),
}))

// Mock React Hook Form
vi.mock('react-hook-form', () => ({
  useForm: () => ({
    register: vi.fn(),
    handleSubmit: vi.fn((fn) => fn),
    setValue: vi.fn(),
    watch: vi.fn(() => ({})),
    formState: { errors: {}, isSubmitting: false },
    reset: vi.fn(),
  }),
  Controller: ({ children }: { children: (props: any) => any }) => children({ field: { onChange: vi.fn(), onBlur: vi.fn(), value: '' } }),
}))

// Mock Zod - use actual Zod for validation tests, only mock if needed
vi.mock('zod', async () => {
  const actual = await vi.importActual('zod')
  return actual
})

// Mock Lucide React icons
vi.mock('lucide-react', () => {
  const icons = ['FileText', 'Briefcase', 'GraduationCap', 'Code', 'Star', 'Heart', 'Download', 'Upload', 'Share', 'Copy', 'Check', 'X', 'Loader', 'AlertCircle', 'Info', 'Settings', 'User', 'LogOut', 'Menu', 'X', 'Sun', 'Moon', 'Github', 'Linkedin', 'Twitter', 'Mail', 'ExternalLink', 'Eye', 'EyeOff', 'Edit', 'Trash', 'Plus', 'Minus', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ChevronUp', 'ChevronDown', 'ChevronLeft', 'ChevronRight', 'MoreHorizontal', 'MoreVertical', 'Search', 'Filter', 'Sort', 'Grid', 'List', 'Home', 'Dashboard', 'Users', 'Building', 'Calendar', 'Clock', 'Bell', 'Notification', 'MessageSquare', 'Send', 'Reply', 'Forward', 'Archive', 'Flag', 'Bookmark', 'Tag', 'Folder', 'File', 'Image', 'Video', 'Audio', 'Pdf', 'Code2', 'Terminal', 'Database', 'Server', 'Cloud', 'Globe', 'Lock', 'Unlock', 'Key', 'Shield', 'AlertTriangle', 'CheckCircle', 'XCircle', 'InfoCircle', 'HelpCircle', 'Circle', 'Square', 'Triangle', 'Hexagon', 'Octagon', 'Pentagon', 'Star', 'Heart', 'ThumbsUp', 'ThumbsDown', 'Award', 'Trophy', 'Medal', 'Crown', 'Gem', 'Diamond', 'Sparkles', 'Zap', 'Flame', 'Fire', 'Droplet', 'Wind', 'CloudSun', 'CloudRain', 'CloudSnow', 'CloudLightning', 'Sun', 'Moon', 'Cloud', 'Umbrella', 'Thermometer', 'Compass', 'MapPin', 'Navigation', 'Target', 'Crosshair', 'Radio', 'Checkbox', 'Toggle', 'Switch', 'Sliders', 'Settings', 'Wrench', 'Hammer', 'Screwdriver', 'Tool', 'Cpu', 'MemoryStick', 'HardDrive', 'Monitor', 'Keyboard', 'Mouse', 'Smartphone', 'Tablet', 'Laptop', 'Watch', 'Headphones', 'Camera', 'Mic', 'Speaker', 'Volume', 'VolumeX', 'MicOff', 'Record', 'Stop', 'Play', 'Pause', 'SkipForward', 'SkipBack', 'FastForward', 'Rewind', 'Eject', 'Power', 'Refresh', 'Rotate', 'Expand', 'Minimize', 'Maximize', 'Fullscreen', 'ZoomIn', 'ZoomOut', 'Move', 'Resize', 'Crop', 'Scissors', 'Copy', 'Paste', 'Cut', 'Edit', 'Save', 'Download', 'Upload', 'CloudUpload', 'CloudDownload', 'Share', 'Link', 'Unlink', 'Chain', 'ChainBroken', 'Anchor', 'Bookmark', 'Tag', 'Label', 'Ticket', 'Receipt', 'Invoice', 'CreditCard', 'Wallet', 'Coin', 'DollarSign', 'Euro', 'Pound', 'Yen', 'Bitcoin', 'Currency', 'Calculator', 'Percent', 'TrendingUp', 'TrendingDown', 'Activity', 'BarChart', 'PieChart', 'LineChart', 'AreaChart', 'ScatterChart', 'CandlestickChart', 'GitBranch', 'GitCommit', 'GitMerge', 'GitPullRequest', 'GitCompare', 'GitFork', 'GitRepo', 'GitBranch', 'GitCommit', 'GitMerge', 'GitPullRequest', 'GitCompare', 'GitFork', 'GitRepo']
  const mocked: any = {}
  icons.forEach(name => {
    mocked[name] = ({ className, ...props }: any) => ({
      type: 'svg',
      props: { className, ...props, 'data-testid': `icon-${name.toLowerCase()}` },
      children: [],
    })
  })
  return mocked
})

// Mock Sonner toast
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn(), loading: vi.fn(), dismiss: vi.fn(), promise: vi.fn() },
  Toaster: () => ({ type: 'div', props: { 'data-testid': 'toaster' }, children: [] }),
}))

// Mock date-fns
vi.mock('date-fns', () => ({
  format: vi.fn((date, fmt) => new Date(date).toISOString()),
  formatDistanceToNow: vi.fn(() => 'a few seconds ago'),
  parseISO: vi.fn((str) => new Date(str)),
  isValid: vi.fn(() => true),
}))

// Mock clsx
vi.mock('clsx', () => ({ clsx: (...args: any[]) => args.filter(Boolean).join(' ') }))

// Mock tailwind-merge
vi.mock('tailwind-merge', () => ({ twMerge: (...args: any[]) => args.join(' ') }))

// Cleanup after each test
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

// Console error suppression for known React warnings
const originalError = console.error
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render is no longer supported') ||
        args[0].includes('act(...)') ||
        args[0].includes('useLayoutEffect does nothing on the server'))
    ) {
      return
    }
    originalError.call(console, ...args)
  }
})

afterAll(() => {
  console.error = originalError
})