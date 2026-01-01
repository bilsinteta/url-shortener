package utils

import (
	"math/rand"
	"shortener-backend/config"
	"shortener-backend/models"
	"strings"
	"time"
)

const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

// Generate random short code
func GenerateShortCode(length int) string {
	if length == 0 {
		length = 6
	}

	seededRand := rand.New(rand.NewSource(time.Now().UnixNano()))
	
	b := make([]byte, length)
	for i := range b {
		b[i] = charset[seededRand.Intn(len(charset))]
	}
	
	return string(b)
}

// Generate unique short code (check if exists in DB)
func GenerateUniqueShortCode(length int) (string, error) {
	maxAttempts := 10
	
	for i := 0; i < maxAttempts; i++ {
		code := GenerateShortCode(length)
		
		// Check if code already exists
		var existingLink models.Link
		result := config.DB.Where("short_code = ?", code).First(&existingLink)
		
		if result.Error != nil {
			// Code doesn't exist, we can use it
			return code, nil
		}
	}
	
	return "", nil
}

// Validate custom short code
func ValidateCustomCode(code string) bool {
	// Only alphanumeric, 3-20 characters
	if len(code) < 3 || len(code) > 20 {
		return false
	}
	
	for _, char := range code {
		if !strings.ContainsRune(charset, char) {
			return false
		}
	}
	
	return true
}