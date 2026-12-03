use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default, laravel::Enum)]
pub enum TimeRange {
    #[serde(rename = "1h")]
    OneHour,
    #[serde(rename = "6h")]
    SixHours,
    #[default]
    #[serde(rename = "24h")]
    TwentyFourHours,
    #[serde(rename = "7d")]
    SevenDays,
    #[serde(rename = "30d")]
    ThirtyDays,
}

impl TimeRange {
    pub const fn label(self) -> &'static str {
        match self {
            Self::OneHour => "1h",
            Self::SixHours => "6h",
            Self::TwentyFourHours => "24h",
            Self::SevenDays => "7d",
            Self::ThirtyDays => "30d",
        }
    }

    const fn span_ms(self) -> i64 {
        match self {
            Self::OneHour => 60 * 60 * 1_000,
            Self::SixHours => 6 * 60 * 60 * 1_000,
            Self::TwentyFourHours => 24 * 60 * 60 * 1_000,
            Self::SevenDays => 7 * 24 * 60 * 60 * 1_000,
            Self::ThirtyDays => 30 * 24 * 60 * 60 * 1_000,
        }
    }

    pub fn start(self, now: Timestamp) -> Timestamp {
        timestamp(now.as_millisecond() - self.span_ms()).unwrap_or(now)
    }

    pub fn previous_start(self, now: Timestamp) -> Timestamp {
        timestamp(now.as_millisecond() - (self.span_ms() * 2)).unwrap_or(now)
    }

    pub const fn bucket_count(self) -> usize {
        match self {
            Self::OneHour => 12,
            Self::SixHours => 12,
            Self::TwentyFourHours => 24,
            Self::SevenDays => 7,
            Self::ThirtyDays => 15,
        }
    }

    pub const fn bucket_ms(self) -> i64 {
        self.span_ms() / self.bucket_count() as i64
    }
}

pub fn timestamp(millisecond: i64) -> Option<Timestamp> {
    Timestamp::from_millisecond(millisecond).ok()
}
