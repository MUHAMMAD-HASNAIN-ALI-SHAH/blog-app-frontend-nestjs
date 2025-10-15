import { useParams } from "react-router-dom";
import Comments from "./Comments";
import { useEffect, useRef, useState } from "react";
import useHomeBlogStore from "../../store/home";
import useAuthStore from "../../store/auth";
import toast from "react-hot-toast";
import BlogDataSkeleton from "../skeleton/BlogDataSkeleton";

const blog = () => {
  const { id } = useParams();
  const blogId = id;
  const { like } = useHomeBlogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { getBlogData, blog, viewBlog } = useHomeBlogStore();
  const { isAuthenticated } = useAuthStore();

  if (blogId === null) {
    return <p>Error: Invalid blog ID</p>;
  }

  const hasViewedRef = useRef(false);

  useEffect(() => {
    if (!blogId || hasViewedRef.current) return;

    hasViewedRef.current = true;

    const fetchData = async () => {
      useHomeBlogStore.getState().clearStateBlogData();
      await viewBlog(blogId);
      await getBlogData(blogId);
    };

    fetchData();
  }, [blogId]);

  const LikeBlog = async (blogId: string | null) => {
    if (!blogId) return;
    if (!isAuthenticated) {
      toast.error("Please login to like a blog", { duration: 3000 });
      return;
    }
    setLoading(true);
    try {
      await like(blogId);
      await getBlogData(blogId);
    } catch (error) {
      console.error("Error liking the blog:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-2 sm:px-0 flex flex-col justify-center items-center mt-5 mb-5">
      <div className="sm:w-[600px] h-full w-full flex flex-col gap-2">
        {blog ? (
          <>
            <img
              src={blog.image}
              alt="Blog Image"
              className="h-[170px] sm:h-[250px] md:h-[300px] w-full object-cover rounded-lg"
            />
            <h1 className="text-2xl font-bold text-start">{blog.title}</h1>
            <p className="text-sm w-full text-justify md:text-lg">
              {blog.description}
            </p>
            <div className="flex flex-col items-center justify-center">
                  <>
                    <button
                      onClick={() => LikeBlog(blog._id)}
                      disabled={loading}
                      className={`ri-heart-3-line text-2xl cursor-pointer ${loading ? "opacity-50" : ""}`}
                      style={{ pointerEvents: loading ? "none" : "auto" }}
                    ></button>
                    <p>{blog.likes?.length || 0}</p>
                  </>
            </div>
            <Comments blogId={blogId!} comments={blog.comments || []} />
          </>
        ) : (
          <BlogDataSkeleton />
        )}
      </div>
    </div>
  );
};

export default blog;
