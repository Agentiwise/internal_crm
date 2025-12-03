import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ContactsTab } from './ContactsTab'

describe('ContactsTab', () => {
  const mockContacts = [
    {
      id: 'contact-1',
      name: 'John Smith',
      email: 'john@example.com',
      phone: '555-0100',
      title: 'CEO',
      is_primary: true,
    },
    {
      id: 'contact-2',
      name: 'Jane Doe',
      email: 'jane@example.com',
      phone: null,
      title: 'CFO',
      is_primary: false,
    },
  ]

  describe('empty state', () => {
    it('should show empty message when contacts is empty', () => {
      render(<ContactsTab contacts={[]} />)

      expect(screen.getByText('No contacts found for this merchant.')).toBeInTheDocument()
    })

    it('should show empty message when contacts is null', () => {
      render(<ContactsTab contacts={null as any} />)

      expect(screen.getByText('No contacts found for this merchant.')).toBeInTheDocument()
    })

    it('should show Add Contact button in empty state', () => {
      render(<ContactsTab contacts={[]} />)

      expect(screen.getByRole('button', { name: /add contact/i })).toBeInTheDocument()
    })
  })

  describe('rendering', () => {
    it('should display Contacts header with count', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('Contacts (2)')).toBeInTheDocument()
    })

    it('should display Add Contact button', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByRole('button', { name: /add contact/i })).toBeInTheDocument()
    })

    it('should display contact names', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('John Smith')).toBeInTheDocument()
      expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    })

    it('should display contact emails', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('john@example.com')).toBeInTheDocument()
      expect(screen.getByText('jane@example.com')).toBeInTheDocument()
    })

    it('should display contact phone when available', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('555-0100')).toBeInTheDocument()
    })

    it('should not display phone for contacts without phone', () => {
      const contactsNoPhone = [{ ...mockContacts[1] }]
      render(<ContactsTab contacts={contactsNoPhone} />)

      expect(screen.queryByText('555-0100')).not.toBeInTheDocument()
    })

    it('should display contact titles', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('CEO')).toBeInTheDocument()
      expect(screen.getByText('CFO')).toBeInTheDocument()
    })

    it('should display Primary badge for primary contact', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('Primary')).toBeInTheDocument()
    })

    it('should not display Primary badge for non-primary contacts', () => {
      const nonPrimaryContacts = [{ ...mockContacts[1] }]
      render(<ContactsTab contacts={nonPrimaryContacts} />)

      expect(screen.queryByText('Primary')).not.toBeInTheDocument()
    })

    it('should display avatar initials', () => {
      render(<ContactsTab contacts={mockContacts} />)

      expect(screen.getByText('JS')).toBeInTheDocument()
      expect(screen.getByText('JD')).toBeInTheDocument()
    })
  })

  describe('links', () => {
    it('should have email links', () => {
      render(<ContactsTab contacts={mockContacts} />)

      const emailLink = screen.getByRole('link', { name: /john@example.com/i })
      expect(emailLink).toHaveAttribute('href', 'mailto:john@example.com')
    })

    it('should have phone links', () => {
      render(<ContactsTab contacts={mockContacts} />)

      const phoneLink = screen.getByRole('link', { name: /555-0100/i })
      expect(phoneLink).toHaveAttribute('href', 'tel:555-0100')
    })
  })

  describe('contact without title', () => {
    it('should handle contact without title', () => {
      const contactNoTitle = [{ ...mockContacts[0], title: null }]
      render(<ContactsTab contacts={contactNoTitle} />)

      expect(screen.getByText('John Smith')).toBeInTheDocument()
      expect(screen.queryByText('CEO')).not.toBeInTheDocument()
    })
  })
})
