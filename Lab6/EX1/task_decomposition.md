# Lab 6 - Social Media Evidence Feed

## Task 1 - Project Initialization

- [x] Initialize React 19 with TypeScript
- [x] Initialize Express 5 backend
- [x] Configure project structure

## Task 2 - Environment Configuration

- [x] Install dependencies
- [x] Configure environment variables
- [x] Protect sensitive credentials

## Task 3 - Database Connection

- [ ] Create MongoDB Atlas database
- [ ] Configure database access
- [x] Configure MongoDB connection URI
- [x] Create database connection module
- [x] Connect MongoDB using Mongoose 8
- [x] Handle database connection errors
- [ ] Verify database connection

## Task 4 - Database Schemas

- [x] Create Post model
- [x] Define authorUid field
- [x] Define mediaUrl field
- [x] Define caption field
- [x] Define Like and Verify fields
- [x] Configure field validation
- [x] Enable automatic timestamps
- [x] Create compound indexes
- [x] Verify schema and indexes with local MongoDB
- [ ] Verify posts collection and indexes in MongoDB Atlas

## Task 5 - Firebase Authentication

- [x] Configure Firebase project
- [x] Enable Google authentication
- [x] Configure Firebase frontend SDK
- [x] Add Firebase Admin SDK configuration
- [ ] Configure a valid Firebase Admin private key
- [x] Implement Google login
- [x] Implement logout
- [x] Implement authentication persistence
- [x] Create authentication middleware
- [x] Verify protected API endpoint with local test credentials
- [ ] Verify live Google sign-in, refresh, and logout

## Task 6 - Cloudinary Configuration

- [x] Implement Cloudinary configuration before the switch to S3

## Task 7 - Upload Signing API

- [ ] Configure private AWS S3 storage
- [x] Install AWS SDK
- [ ] Configure S3 credentials
- [ ] Configure browser CORS
- [x] Create authenticated signing endpoint
- [x] Generate unique upload keys
- [x] Bind MIME type and file size
- [x] Set expiration to 300 seconds
- [x] Test signing endpoint locally
- [ ] Verify signing with live Firebase and AWS credentials

## Task 8 - Upload Security

- [x] Verify Multer dependency
- [x] Restrict file size to 5 MB
- [x] Validate MIME types
- [x] Validate binary magic bytes
- [x] Verify upload ownership
- [x] Validate the exact uploaded object version
- [x] Delete invalid media
- [x] Promote verified media to permanent storage
- [x] Update Post schema
- [x] Test upload confirmation locally with S3 fixtures
- [ ] Verify a browser upload and confirmation against the live S3 bucket

## Task 9 - Post REST API

- [ ] Create post endpoint
- [ ] Retrieve posts endpoint
- [ ] Generate temporary media read URLs
- [ ] Implement Like and Verify endpoints

## Task 10 - Feed Layout

- [ ] Define TypeScript interfaces
- [ ] Create responsive feed layout

## Task 11 - StoriesStrip

- [ ] Create StoriesStrip component
- [ ] Display incident updates

## Task 12 - EvidenceUploadForm

- [ ] Create upload form
- [ ] Upload media directly to cloud storage
- [ ] Submit post metadata

## Task 13 - PostStream

- [ ] Display posts
- [ ] Implement Like, Verify and Share buttons

## Task 14 - Real-Time Integration

- [ ] Configure Pusher
- [ ] Implement usePusherDelta
- [ ] Prevent duplicate posts

## Task 15 - Testing and Final Verification

- [ ] Verify WCAG 2.2 AA requirements
- [ ] Verify upload security
- [ ] Verify real-time updates
- [ ] Remove console warnings
- [ ] Verify production build
