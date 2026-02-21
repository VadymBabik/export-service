import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export interface PostsExportEmailProps {
  name: string;
  postCount: number;
  format?: 'PDF' | 'CSV';
}

export const PostsExportEmail = ({ name, postCount, format = 'PDF' }: PostsExportEmailProps) => {
  const isCsv = format === 'CSV';

  const attachmentLabel = isCsv
    ? '1 CSV file'
    : `${postCount} PDF ${postCount === 1 ? 'file' : 'files'}`;

  const description = isCsv
    ? `The CSV file includes title, content, author, and creation date for each of ${postCount} ${postCount === 1 ? 'post' : 'posts'}.`
    : 'Each file contains a single post with its title, content, author, and creation date in A4 format.';

  return (
    <Html>
      <Head />
      <Preview>Your posts export is ready - {attachmentLabel} attached</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>Posts Export</Heading>
          <Hr style={styles.hr} />
          <Text style={styles.text}>Hello, {name}.</Text>
          <Text style={styles.text}>
            Your posts export is ready. We have attached <strong>{attachmentLabel}</strong> to this
            email.
          </Text>
          <Text style={styles.textMuted}>{description}</Text>
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              &copy; {new Date().getFullYear()} Test App. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const styles = {
  body: {
    backgroundColor: '#f6f9fc',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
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
    fontWeight: '600' as const,
    color: '#1a1a1a',
    textAlign: 'center' as const,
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
    textAlign: 'center' as const,
    margin: '0',
  },
};
