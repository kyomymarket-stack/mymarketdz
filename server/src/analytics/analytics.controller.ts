import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('analytics')
@UseGuards(AuthGuard('jwt'))
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('stats')
    getStats() {
        return this.analyticsService.getDashboardStats();
    }

    @Get('revenue-chart')
    getRevenueChart() {
        return this.analyticsService.getRevenueOverTime();
    }
}
