import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  address: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  displayName: {
    type: String
  },
  avatar: {
    type: String
  },
  verified: {
    wallet: {
      type: Boolean,
      default: true
    },
    github: {
      type: Boolean,
      default: false
    },
    twitter: {
      type: Boolean,
      default: false
    }
  },
  profile: {
    bio: String,
    website: String,
    github: String,
    twitter: String
  },
  stats: {
    bountiesCompleted: {
      type: Number,
      default: 0
    },
    projectsFunded: {
      type: Number,
      default: 0
    },
    grantsReceived: {
      type: Number,
      default: 0
    },
    ideasSubmitted: {
      type: Number,
      default: 0
    }
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  lastApplicationReset: {
    type: Date,
    default: Date.now
  },
  stxAddress: {
    type: String
  },
  btcAddress: {
    type: String
  },
  publicKey: {
    type: String
  },
  username: {
    type: String,
    unique: true,
    sparse: true
  },
  email: {
    type: String,
    unique: true,
    sparse: true
  },
  profileData: {
    name: String,
    bio: String,
    avatar: String,
    skills: [String],
    githubUrl: String,
    portfolioUrl: String,
    location: String,
    timezone: String
  },
  stackerScore: {
    type: Number,
    default: 0
  },
  totalEarned: {
    type: Number,
    default: 0
  },
  completedProjects: {
    type: Number,
    default: 0
  },
  reputation: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'creator', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
})

const BountySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  creatorAddress: {
    type: String,
    required: true
  },
  workerAddress: {
    type: String
  },
  amount: {
    type: Number,
    required: true
  },
  skills: [String],
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  contractBountyId: {
    type: Number
  },
  deadline: {
    type: Date
  },
  applications: [{
    applicantAddress: String,
    proposal: String,
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
  }],
  submissions: [{
    submitterAddress: String,
    submissionUrl: String,
    description: String,
    submittedAt: { type: Date, default: Date.now }
  }],
  metadata: {
    category: String,
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
    estimatedHours: Number
  }
}, {
  timestamps: true
})

const GrantSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  creatorAddress: {
    type: String,
    required: true
  },
  fundingGoal: {
    type: Number,
    required: true
  },
  currentFunding: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['open', 'funded', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  deadline: {
    type: Date
  },
  category: {
    type: String,
    required: true
  },
  skills: [String],
  milestones: [{
    title: String,
    description: String,
    amount: Number,
    deliverables: [String],
    deadline: Date,
    completed: { type: Boolean, default: false },
    completedAt: Date
  }],
  supporters: [{
    address: String,
    amount: Number,
    supportedAt: { type: Date, default: Date.now }
  }],
  applications: [{
    applicantAddress: String,
    proposal: String,
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
  }],
  metadata: {
    category: String,
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
    estimatedTime: String,
    tags: [String],
    requirements: [String]
  }
}, {
  timestamps: true
})

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  creatorAddress: {
    type: String,
    required: true
  },
  fundingGoal: {
    type: Number,
    required: true
  },
  currentFunding: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['planning', 'active', 'completed', 'cancelled'],
    default: 'planning'
  },
  category: {
    type: String,
    default: 'general'
  },
  skills: [String],
  milestones: [{
    title: String,
    description: String,
    amount: Number,
    deliverables: [String],
    deadline: Date,
    completed: { type: Boolean, default: false },
    completedAt: Date
  }],
  contributors: [{
    address: String,
    amount: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  applications: [{
    applicantAddress: String,
    proposal: String,
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
  }],
  metadata: {
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    estimatedTime: String,
    tags: [String],
    requirements: [String]
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
})

const IdeaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  creatorAddress: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'in_development', 'completed', 'archived'],
    default: 'published'
  },
  category: {
    type: String,
    required: true
  },
  tags: [String],
  upvotes: [{
    voterAddress: String,
    votedAt: { type: Date, default: Date.now }
  }],
  downvotes: [{
    voterAddress: String,
    votedAt: { type: Date, default: Date.now }
  }],
  implementationProjects: [{
    projectId: String,
    status: { type: String, enum: ['planned', 'in_progress', 'completed'] }
  }],
  viewCount: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  comments: [{
    authorAddress: String,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }],
  collaborators: [{
    address: String,
    role: String,
    joinedAt: { type: Date, default: Date.now }
  }],
  resources: [{
    title: String,
    url: String,
    type: { type: String, enum: ['link', 'document', 'image'] },
    addedAt: { type: Date, default: Date.now }
  }],
  metadata: {
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
    estimatedTime: String,
    requiredSkills: [String],
    marketPotential: { type: String, enum: ['low', 'medium', 'high'] },
    feasibility: { type: String, enum: ['low', 'medium', 'high'] }
  }
}, {
  timestamps: true
})

// Create indexes for better performance
UserSchema.index({ stxAddress: 1 })
UserSchema.index({ stackerScore: -1 })
UserSchema.index({ totalEarned: -1 })
UserSchema.index({ 'stats.bountiesCompleted': -1 })
UserSchema.index({ 'stats.projectsFunded': -1 })
UserSchema.index({ 'stats.grantsReceived': -1 })
UserSchema.index({ 'stats.ideasSubmitted': -1 })

BountySchema.index({ status: 1 })
BountySchema.index({ creatorAddress: 1 })
BountySchema.index({ createdAt: -1 })
BountySchema.index({ deadline: 1 })
BountySchema.index({ skills: 1 })
BountySchema.index({ 'metadata.category': 1 })
BountySchema.index({ 'metadata.difficulty': 1 })

GrantSchema.index({ status: 1 })
GrantSchema.index({ creatorAddress: 1 })
GrantSchema.index({ createdAt: -1 })
GrantSchema.index({ deadline: 1 })
GrantSchema.index({ skills: 1 })
GrantSchema.index({ category: 1 })
GrantSchema.index({ fundingGoal: -1 })

IdeaSchema.index({ creatorAddress: 1 })
IdeaSchema.index({ category: 1 })
IdeaSchema.index({ createdAt: -1 })
IdeaSchema.index({ tags: 1 })
IdeaSchema.index({ status: 1 })
IdeaSchema.index({ 'metadata.difficulty': 1 })
IdeaSchema.index({ viewCount: -1 })
IdeaSchema.index({ featured: -1 })

export const User = mongoose.models.User || mongoose.model('User', UserSchema)
export const Bounty = mongoose.models.Bounty || mongoose.model('Bounty', BountySchema)
export const Grant = mongoose.models.Grant || mongoose.model('Grant', GrantSchema)
export const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema)
export const Idea = mongoose.models.Idea || mongoose.model('Idea', IdeaSchema)
