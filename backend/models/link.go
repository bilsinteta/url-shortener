package models

import (
	"time"

	"gorm.io/gorm"
)

type Link struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	ShortCode   string         `gorm:"type:varchar(20);unique;not null;index" json:"short_code"`
	OriginalURL string         `gorm:"type:text;not null" json:"original_url"`
	UserID      *uint          `json:"user_id,omitempty"` // Nullable, untuk anonymous links
	ClickCount  int            `gorm:"default:0" json:"click_count"`
	ExpiresAt   *time.Time     `json:"expires_at,omitempty"`
	IsActive    bool           `gorm:"default:true" json:"is_active"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	
	// Relations
	User   *User        `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Clicks []ClickLog   `gorm:"foreignKey:LinkID" json:"clicks,omitempty"`
}
