# Supabase Storage Setup Guide

## Setting up the Menu Images Bucket

Follow these steps to enable image uploads for menu items:

### Option 1: Using Supabase Dashboard (Recommended)

1. **Go to Storage in Supabase Dashboard**
   - Navigate to your Supabase project
   - Click on "Storage" in the left sidebar

2. **Create a New Bucket**
   - Click "New bucket"
   - Bucket name: `menu-images`
   - **Make it PUBLIC** (toggle the "Public bucket" option)
   - Click "Create bucket"

3. **Configure Policies (if needed)**
   - The bucket should automatically have public read access
   - For write access, you can use the default authenticated user policies

### Option 2: Using SQL Editor

1. **Go to SQL Editor in Supabase Dashboard**
   - Click on "SQL Editor" in the left sidebar

2. **Run the Storage Setup Script**
   - Copy the contents of `supabase/storage-setup.sql`
   - Paste into the SQL editor
   - Click "Run"

### Verification

After setup, verify the bucket is working:

1. Go to Storage → menu-images
2. Try uploading a test image manually
3. Check if you can view the image using the public URL

### File Upload Limits

- **Maximum file size**: 5MB
- **Allowed formats**: All image types (jpg, png, webp, etc.)
- **Storage location**: `menu-items/{timestamp}-{random}.{ext}`

### Troubleshooting

**Error: "Bucket not found"**
- Make sure the bucket name is exactly `menu-images`
- Verify the bucket is created in your Supabase project

**Error: "Permission denied"**
- Check that the bucket is set to PUBLIC
- Verify you're logged in as an admin when uploading

**Error: "File too large"**
- Maximum file size is 5MB
- Compress your images before uploading

### Security Notes

- Public read access allows anyone to view uploaded images
- Only authenticated users (admins) can upload/delete images
- Images are stored with unique filenames to prevent conflicts
- Consider implementing image optimization/compression for production use
