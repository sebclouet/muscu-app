import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kjwmbdeocsuqdrwjdlvy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtqd21iZGVvY3N1cWRyd2pkbHZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMjQ0MTYsImV4cCI6MjA5NDYwMDQxNn0._wNtsbNFQDDRfRJmyNOYi8wUWM4x5WIv5bckZ7_X3nA'

export const supabase = createClient(supabaseUrl, supabaseKey)