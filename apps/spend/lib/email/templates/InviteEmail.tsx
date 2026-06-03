import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import * as React from 'react'

interface InviteEmailProps {
  companyName: string
  inviterName: string
  role: string
  inviteUrl: string
}

const roleLabels: Record<string, string> = {
  admin: 'Admin',
  finance_manager: 'Finance Manager',
  department_head: 'Department Head',
  employee: 'Employee',
}

export function InviteEmail({ companyName, inviterName, role, inviteUrl }: InviteEmailProps) {
  const roleLabel = roleLabels[role] ?? role

  return (
    <Html>
      <Head />
      <Preview>
        {inviterName} invited you to join {companyName} on APOTSA
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Wordmark */}
          <Text style={wordmark}>APOTSA</Text>

          {/* Card */}
          <Section style={card}>
            <Text style={heading}>
              You&apos;re invited to join {companyName}
            </Text>

            <Text style={paragraph}>
              <strong>{inviterName}</strong> has invited you to join{' '}
              <strong>{companyName}</strong> on APOTSA as a{' '}
              <strong>{roleLabel}</strong>.
            </Text>

            <Text style={paragraph}>
              APOTSA is a financial operations platform for Indian SMBs —
              expense management, GST reconciliation, and instant UPI
              reimbursements in one place.
            </Text>

            <Section style={btnContainer}>
              <Button style={button} href={inviteUrl}>
                Accept invitation
              </Button>
            </Section>

            <Text style={fallbackLabel}>Or copy this link into your browser:</Text>
            <Text style={fallbackUrl}>{inviteUrl}</Text>

            <Hr style={hr} />

            <Text style={footer}>
              This invitation expires in <strong>7 days</strong>. If you
              didn&apos;t expect this email, you can safely ignore it — no
              account will be created without your action.
            </Text>
          </Section>

          <Text style={footerBottom}>
            © 2026 APOTSA Technologies Pvt Ltd · Bangalore
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export default InviteEmail

// ─── Styles ──────────────────────────────────────────────────────────────────

const main: React.CSSProperties = {
  backgroundColor: '#FAFAF9',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
}

const container: React.CSSProperties = {
  maxWidth: '560px',
  margin: '40px auto',
  padding: '0 16px',
}

const wordmark: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: '700',
  color: '#0A0A0A',
  letterSpacing: '-0.5px',
  marginBottom: '28px',
  marginTop: '0',
}

const card: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E5E5E5',
  borderRadius: '16px',
  padding: '40px',
}

const heading: React.CSSProperties = {
  fontSize: '22px',
  fontWeight: '600',
  color: '#0A0A0A',
  marginTop: '0',
  marginBottom: '20px',
  lineHeight: '1.3',
}

const paragraph: React.CSSProperties = {
  fontSize: '15px',
  color: '#525252',
  lineHeight: '1.6',
  marginBottom: '16px',
  marginTop: '0',
}

const btnContainer: React.CSSProperties = {
  textAlign: 'center',
  marginTop: '32px',
  marginBottom: '32px',
}

const button: React.CSSProperties = {
  backgroundColor: '#2563EB',
  borderRadius: '8px',
  color: '#FFFFFF',
  fontSize: '15px',
  fontWeight: '600',
  padding: '12px 32px',
  textDecoration: 'none',
  display: 'inline-block',
}

const fallbackLabel: React.CSSProperties = {
  fontSize: '13px',
  color: '#737373',
  marginBottom: '4px',
  marginTop: '0',
}

const fallbackUrl: React.CSSProperties = {
  fontSize: '13px',
  color: '#2563EB',
  wordBreak: 'break-all',
  marginTop: '0',
  marginBottom: '0',
}

const hr: React.CSSProperties = {
  borderColor: '#E5E5E5',
  marginTop: '28px',
  marginBottom: '20px',
}

const footer: React.CSSProperties = {
  fontSize: '13px',
  color: '#737373',
  lineHeight: '1.5',
  marginTop: '0',
  marginBottom: '0',
}

const footerBottom: React.CSSProperties = {
  fontSize: '12px',
  color: '#A3A3A3',
  textAlign: 'center',
  marginTop: '24px',
}
