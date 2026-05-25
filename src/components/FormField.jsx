'use client';

import React from 'react';
import { FORM_LABEL, FORM_INPUT_BASE } from '@/lib/styleConstants';

/**
 * Reusable form field component for text, number, and textarea inputs
 * Reduces duplication across Timetable, Habits, and Reflection forms
 * 
 * @param {string} label - Form field label
 * @param {string} value - Current input value
 * @param {Function} onChange - Change handler
 * @param {string} type - Input type (text, number, email, password, textarea)
 * @param {number} rows - Number of rows for textarea
 * @param {string} placeholder - Placeholder text
 * @param {string} error - Error message to display
 * @param {boolean} required - Whether field is required
 * @param {number} maxLength - Maximum input length
 */
export default function FormField({
  label,
  value,
  onChange,
  type = 'text',
  rows = 2,
  placeholder = '',
  error = null,
  required = false,
  maxLength = null
}) {
  const inputProps = {
    value,
    onChange,
    placeholder,
    ...(maxLength && { maxLength })
  };

  return (
    <div>
      {label && (
        <label style={FORM_LABEL}>
          {label}
          {required && <span style={{ color: 'var(--accent-purple)' }}> *</span>}
        </label>
      )}
      
      {type === 'textarea' ? (
        <textarea
          rows={rows}
          style={FORM_INPUT_BASE}
          {...inputProps}
        />
      ) : (
        <input
          type={type}
          style={FORM_INPUT_BASE}
          {...inputProps}
        />
      )}
      
      {error && (
        <span style={{
          fontSize: '0.75rem',
          color: 'var(--color-health)',
          marginTop: '0.25rem',
          display: 'block'
        }}>
          {error}
        </span>
      )}
    </div>
  );
}
