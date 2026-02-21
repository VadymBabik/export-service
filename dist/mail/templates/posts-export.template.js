"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostsExportEmail = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const components_1 = require("@react-email/components");
const PostsExportEmail = ({ name, postCount, format = 'PDF' }) => {
    const isCsv = format === 'CSV';
    const attachmentLabel = isCsv
        ? '1 CSV file'
        : `${postCount} PDF ${postCount === 1 ? 'file' : 'files'}`;
    const description = isCsv
        ? `The CSV file includes title, content, author, and creation date for each of ${postCount} ${postCount === 1 ? 'post' : 'posts'}.`
        : 'Each file contains a single post with its title, content, author, and creation date in A4 format.';
    return ((0, jsx_runtime_1.jsxs)(components_1.Html, { children: [(0, jsx_runtime_1.jsx)(components_1.Head, {}), (0, jsx_runtime_1.jsxs)(components_1.Preview, { children: ["Your posts export is ready - ", attachmentLabel, " attached"] }), (0, jsx_runtime_1.jsx)(components_1.Body, { style: styles.body, children: (0, jsx_runtime_1.jsxs)(components_1.Container, { style: styles.container, children: [(0, jsx_runtime_1.jsx)(components_1.Heading, { style: styles.heading, children: "Posts Export" }), (0, jsx_runtime_1.jsx)(components_1.Hr, { style: styles.hr }), (0, jsx_runtime_1.jsxs)(components_1.Text, { style: styles.text, children: ["Hello, ", name, "."] }), (0, jsx_runtime_1.jsxs)(components_1.Text, { style: styles.text, children: ["Your posts export is ready. We have attached ", (0, jsx_runtime_1.jsx)("strong", { children: attachmentLabel }), " to this email."] }), (0, jsx_runtime_1.jsx)(components_1.Text, { style: styles.textMuted, children: description }), (0, jsx_runtime_1.jsx)(components_1.Section, { style: styles.footer, children: (0, jsx_runtime_1.jsxs)(components_1.Text, { style: styles.footerText, children: ["\u00A9 ", new Date().getFullYear(), " Test App. All rights reserved."] }) })] }) })] }));
};
exports.PostsExportEmail = PostsExportEmail;
const styles = {
    body: {
        backgroundColor: '#f6f9fc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
    },
    container: {
        backgroundColor: '#ffffff',
        margin: '0 auto',
        padding: '40px 20px',
        maxWidth: '560px',
        borderRadius: '8px',
        border: '1px solid #e6ebf1',
    },
    heading: {
        fontSize: '24px',
        fontWeight: '600',
        color: '#1a1a1a',
        textAlign: 'center',
        margin: '0 0 16px',
    },
    hr: {
        borderColor: '#e6ebf1',
        margin: '20px 0',
    },
    text: {
        fontSize: '14px',
        lineHeight: '24px',
        color: '#525f7f',
        margin: '0 0 12px',
    },
    textMuted: {
        fontSize: '13px',
        lineHeight: '22px',
        color: '#8898aa',
        margin: '16px 0 0',
    },
    footer: {
        marginTop: '32px',
    },
    footerText: {
        fontSize: '12px',
        color: '#8898aa',
        textAlign: 'center',
        margin: '0',
    },
};
//# sourceMappingURL=posts-export.template.js.map