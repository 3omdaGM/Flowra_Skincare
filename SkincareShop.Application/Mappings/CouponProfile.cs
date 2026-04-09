using AutoMapper;
using SkincareShop.Application.DTOs.Coupons;
using SkincareShop.Domain.Entities;

namespace SkincareShop.Application.Mappings;

public class CouponProfile : Profile
{
    public CouponProfile()
    {
        CreateMap<Coupon, CouponDto>();
        CreateMap<CreateCouponDto, Coupon>();
        CreateMap<UpdateCouponDto, Coupon>()
            .ForAllMembers(o => o.Condition(
                (src, dest, srcMember) => srcMember is not null));
    }
}