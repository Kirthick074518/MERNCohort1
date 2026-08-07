import BlogModel from "./blog.model.js";

export function createBlog(data, callback) {
    const blog = new BlogModel(data);
    blog.save()
        .then((result) => callback(null, result))
        .catch((error) => callback(error, null));
}

export function getAllBlogs(callback) {
    BlogModel.find()
        .then((blogs) => callback(null, blogs))
        .catch((error) => callback(error, null));
}

export function getBlogById(id, callback) {
    BlogModel.findById(id)
        .then((blog) => callback(null, blog))
        .catch((error) => callback(error, null));
}

export function deleteBlogById(id, callback) {
    BlogModel.findByIdAndDelete(id)
        .then((blog) => callback(null, blog))
        .catch((error) => callback(error, null));
}
