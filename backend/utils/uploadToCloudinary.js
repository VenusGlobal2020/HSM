

// import cloudinary from "./cloudinary.js";

// export const uploadToCloudinary = (file, folder) => {
//     return new Promise((resolve, reject) => {
//         const stream = cloudinary.uploader.upload_stream(
//             {
//                 folder,
//                 resource_type: "auto", // <== IMPORTANT: allow pdf, image, video, etc.
//                 public_id: Date.now(), // optional unique name
//             },
//             (error, result) => {
//                 if (error) return reject(error);
//                 resolve(result.secure_url);
//             }
//         );

//         stream.end(file.data); // buffer from express-fileupload
//     });
// };



import { v4 as uuid } from "uuid";
import cloudinary from "./cloudinary.js";

export const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "auto",
                public_id: `${folder}/${uuid()}`,
                overwrite: false,
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result.secure_url);
            }
        ).end(file.data);
    });
};
