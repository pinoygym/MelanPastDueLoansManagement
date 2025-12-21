
import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

// Register standard fonts
StyleSheet.create({});

const styles = StyleSheet.create({
  page: {
    padding: 60,
    fontSize: 11,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
    color: '#1a1a1a',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textTransform: 'uppercase',
    color: '#1e3a8a',
  },
  section: {
    marginBottom: 15,
  },
  label: {
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 60,
    borderTop: 1,
    borderColor: '#e5e7eb',
    paddingTop: 20,
    fontSize: 9,
    color: '#6b7280',
    textAlign: 'center',
  },
  signature: {
    marginTop: 40,
  }
});

interface PDFProps {
  borrowerName: string;
  loanId: string;
  outstandingBalance: number;
  currentDate: string;
  isFinalNotice: boolean;
}

export const DemandLetterPDF = ({ borrowerName, loanId, outstandingBalance, currentDate, isFinalNotice }: PDFProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>MILAN LENDING CORPORATION</Text>
        <Text>Legal Compliance & Recovery Department</Text>
        <Text>Date: {currentDate}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>RE: NOTICE OF DEBT - {isFinalNotice ? 'FINAL WARNING' : 'FIRST DEMAND'}</Text>
        <Text>Account Reference: {loanId}</Text>
      </View>

      <View style={styles.section}>
        <Text>Dear {borrowerName},</Text>
      </View>

      <View style={styles.section}>
        <Text>
          This letter serves as formal notification regarding your outstanding loan balance of 
          <Text style={styles.label}> ${outstandingBalance.toLocaleString()}</Text>.
        </Text>
      </View>

      <View style={styles.section}>
        {isFinalNotice ? (
          <Text>
            Despite our previous communications, your account remains significantly past due. 
            This is your FINAL NOTICE. Failure to remit payment in full or contact our offices to 
            establish a settlement plan within 48 hours will result in the immediate escalation of this 
            file to our legal counsel for filing in Small Claims Court.
          </Text>
        ) : (
          <Text>
            Our records indicate that your payment is currently overdue. We understand that financial 
            difficulties can arise unexpectedly, and we are prepared to discuss repayment options with you. 
            Please contact our collections department immediately to prevent further escalation of this matter.
          </Text>
        )}
      </View>

      <View style={styles.signature}>
        <Text>Sincerely,</Text>
        <Text style={{ marginTop: 20, fontWeight: 'bold' }}>Milan Recovery Engine</Text>
        <Text>Automated Compliance Officer</Text>
      </View>

      <View style={styles.footer}>
        <Text>Milan Lending Corporation • Licensed Debt Collection Agency • This is an attempt to collect a debt.</Text>
      </View>
    </Page>
  </Document>
);
