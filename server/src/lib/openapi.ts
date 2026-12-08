export const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'EngiRate API',
    version: '1.0.0',
    description:
      'REST API for EngiRate — the B.Tech Engineering Cinema Journal. Features IMDb Bayesian ranking, anonymous guest rating with account claiming, 4-axis trauma comparisons, semester forecasts, and community moderation.',
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    { url: 'https://engirate.onrender.com', description: 'Production (Render)' },
    { url: 'http://localhost:3001', description: 'Local Development' },
  ],
  tags: [
    { name: 'Health', description: 'Service & Neon Postgres connectivity probes' },
    { name: 'Auth', description: 'Registration, Argon2 login, httpOnly JWT cookies & guest claiming' },
    { name: 'Subjects', description: 'Catalog browse, case-insensitive search, dossiers & proposals' },
    { name: 'Ratings & Reviews', description: '4-axis scoring, guest votes, reactions & comments' },
    { name: 'Charts & Analytics', description: 'Cached Bayesian leaderboards, VS comparisons & forecasts' },
    { name: 'Community', description: 'Watchlists, archetypes, parody credits & survival resources' },
    { name: 'Admin', description: 'Moderation queue & subject publishing (role: admin)' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Verify API and PostgreSQL database connectivity',
        responses: {
          '200': { description: 'Database connected' },
          '503': { description: 'Database unavailable' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new student account (claims guest ratings automatically)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                  username: { type: 'string', example: 'nightbefore_critic' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  branch: { type: 'string', example: 'CSE' },
                  gradYear: { type: 'integer', example: 2026 },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Registered and issued httpOnly JWT cookie' },
          '400': { description: 'Validation error' },
          '409': { description: 'Username or email already taken' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate with email & password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Authenticated with httpOnly JWT cookie' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Fetch current authenticated user profile',
        responses: {
          '200': { description: 'Current user profile' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/subjects': {
      get: {
        tags: ['Subjects'],
        summary: 'List and filter approved subjects with case-insensitive search',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Matches title, acronym, or aliases' },
          { name: 'dept', in: 'query', schema: { type: 'string' }, description: 'e.g. CSE, ECE, ME' },
          { name: 'sem', in: 'query', schema: { type: 'integer' } },
          { name: 'type', in: 'query', schema: { type: 'string', enum: ['Core', 'Lab', 'Elective'] } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['weighted', 'brain_melt', 'survival', 'votes'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { '200': { description: 'Paginated subjects list' } },
      },
    },
    '/api/subjects/{slug}': {
      get: {
        tags: ['Subjects'],
        summary: 'Get full subject dossier, histogram, branch sentiment & Director’s Cut metrics',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Subject dossier payload' },
          '404': { description: 'Subject not found' },
        },
      },
    },
    '/api/subjects/submit': {
      post: {
        tags: ['Subjects'],
        summary: 'Propose a missing engineering subject (enters admin pending queue)',
        responses: {
          '200': { description: 'Subject created with pending status' },
          '401': { description: 'Authentication required' },
        },
      },
    },
    '/api/ratings/subjects/{subjectId}/rate': {
      post: {
        tags: ['Ratings & Reviews'],
        summary: 'Submit or update a 4-axis rating (supports anonymous guest cookies)',
        parameters: [{ name: 'subjectId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['overall', 'survival', 'brainMelt', 'realValue', 'statusTag'],
                properties: {
                  overall: { type: 'integer', minimum: 1, maximum: 10 },
                  survival: { type: 'integer', minimum: 1, maximum: 10 },
                  brainMelt: { type: 'integer', minimum: 1, maximum: 10 },
                  realValue: { type: 'integer', minimum: 1, maximum: 10 },
                  genres: { type: 'array', items: { type: 'string' }, maxItems: 3 },
                  statusTag: { type: 'string', enum: ['Survived', 'Barely Escaped', 'Currently Suffering', 'Got a Backlog', 'Certified Topper'] },
                  reviewHeadline: { type: 'string' },
                  reviewBody: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Rating saved, Bayesian stats updated, certificate returned' } },
      },
    },
    '/api/reviews/subjects/{subjectId}': {
      get: {
        tags: ['Ratings & Reviews'],
        summary: 'List reviews for a subject with sort and branch filtering',
        parameters: [
          { name: 'subjectId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['recent', 'top', 'unhinged'] } },
          { name: 'branch', in: 'query', schema: { type: 'string' }, description: 'Filter reviews by reviewer branch' },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        ],
        responses: { '200': { description: 'Paginated reviews and available branch filters' } },
      },
    },
    '/api/charts/top': {
      get: {
        tags: ['Charts & Analytics'],
        summary: 'Hall of Fame — highest IMDb Bayesian weighted score (cached 30s)',
        responses: { '200': { description: 'Top rated subjects' } },
      },
    },
    '/api/charts/hardest': {
      get: {
        tags: ['Charts & Analytics'],
        summary: 'Hall of Pain — highest Brain Melt index (cached 30s)',
        responses: { '200': { description: 'Highest brain melt subjects' } },
      },
    },
    '/api/charts/easiest': {
      get: {
        tags: ['Charts & Analytics'],
        summary: 'GPA Farmers — highest 1-Night Survival score (cached 30s)',
        responses: { '200': { description: 'Highest survival subjects' } },
      },
    },
    '/api/charts/most-controversial': {
      get: {
        tags: ['Charts & Analytics'],
        summary: 'Most Polarizing — highest score standard deviation (cached 30s)',
        responses: { '200': { description: 'Most polarizing subjects' } },
      },
    },
    '/api/compare': {
      get: {
        tags: ['Charts & Analytics'],
        summary: 'Compare 2–4 subjects side-by-side with radar coordinates & editorial verdict',
        parameters: [{ name: 'slugs', in: 'query', required: true, schema: { type: 'string', example: 'operating-systems,database-management-systems' } }],
        responses: { '200': { description: 'Comparison radar data and verdict' } },
      },
    },
    '/api/forecast': {
      post: {
        tags: ['Charts & Analytics'],
        summary: 'Simulate semester survival index, median sleep hours & hazard warnings',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['subjectIds'],
                properties: {
                  subjectIds: { type: 'array', items: { type: 'integer' }, minItems: 2, maxItems: 8 },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Semester Survival Forecast payload' } },
      },
    },
    '/api/lists': {
      get: {
        tags: ['Community'],
        summary: 'Browse public curated watchlists',
        responses: { '200': { description: 'Watchlists array' } },
      },
      post: {
        tags: ['Community'],
        summary: 'Create a new public watchlist (auth required)',
        responses: { '200': { description: 'Created watchlist' } },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Site-wide database counts (admin role required)',
        responses: {
          '200': { description: 'Counts of users, subjects, ratings, reviews & open reports' },
          '403': { description: 'Admin privileges required' },
        },
      },
    },
    '/api/admin/subjects/pending': {
      get: {
        tags: ['Admin'],
        summary: 'List pending community subject proposals (admin role required)',
        responses: { '200': { description: 'Pending subject records' } },
      },
    },
  },
} as const
