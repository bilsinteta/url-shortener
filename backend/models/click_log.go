package models

import "time"

type ClickLog struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	LinkID    uint      `gorm:"not null;index" json:"link_id"`
	IPAddress string    `gorm:"type:varchar(45)" json:"ip_address"`
	UserAgent string    `gorm:"type:text" json:"user_agent"`
	Referer   string    `gorm:"type:text" json:"referer"`
	Country   string    `gorm:"type:varchar(100)" json:"country,omitempty"`
	City      string    `gorm:"type:varchar(100)" json:"city,omitempty"`
	ClickedAt time.Time `gorm:"index" json:"clicked_at"`
	
	// Relations
	Link Link `gorm:"foreignKey:LinkID" json:"link,omitempty"`
}