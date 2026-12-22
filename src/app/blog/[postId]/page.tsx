import PostDetails from './_components/post-details';
import PublicLayout from '@/app/public-layout';

export default function BlogPostPage() {
    return (
        <PublicLayout>
            <div className="max-w-4xl mx-auto pb-12">
                <PostDetails />
            </div>
        </PublicLayout>
    );
}
