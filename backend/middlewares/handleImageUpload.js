import multer from 'multer';

// Upload image temporarily to "uploads" folder
export const imageUpload = multer({
    dest: './uploads/',
})