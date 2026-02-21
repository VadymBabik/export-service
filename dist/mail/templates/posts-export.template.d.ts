export interface PostsExportEmailProps {
    name: string;
    postCount: number;
    format?: 'PDF' | 'CSV';
}
export declare const PostsExportEmail: ({ name, postCount, format }: PostsExportEmailProps) => any;
